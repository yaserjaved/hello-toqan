<?php
// A small MCP server over Streamable HTTP: tools, resources and prompts. Stateless and read-only.
// It answers from the CV and the plan on the page next door, so there is one copy of the facts.
declare(strict_types=1);

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const TOPICS = ['ai' => 'agents, MCP and AI', 'ship' => 'shipping code', 'dev' => 'Git, Docker and cloud', 'teach' => 'teaching and writing', 'people' => 'community and events', 'team' => 'working with teams'];
const STOP = ['a', 'about', 'an', 'and', 'any', 'are', 'can', 'did', 'do', 'does', 'ever', 'experience', 'experienced', 'for', 'from', 'go', 'has', 'have', 'he', 'his', 'how', 'in', 'is', 'it', 'know', 'like', 'me', 'much', 'of', 'on', 'or', 'some', 'tell', 'that', 'the', 'to', 'used', 'using', 'use', 'was', 'what', 'when', 'where', 'which', 'who', 'why', 'with', 'worked', 'yaser', 'year', 'years', 'you', 'your'];
// Words people ask with, next to the words the CV uses.
const ALSO = ['cloud' => ['aws', 'modal'], 'container' => ['docker'], 'terminal' => ['git'], 'devops' => ['docker', 'aws'], 'llm' => ['model', 'ai'], 'agent' => ['mcp', 'model'], 'teach' => ['workshop', 'talk', 'lesson'], 'event' => ['meetup', 'host'], 'hackathon' => ['event', 'workshop'], 'community' => ['forum', 'meetup'], 'support' => ['forum', 'question'], 'doc' => ['notes', 'quickstart'], 'write' => ['wrote', 'quickstart'], 'lead' => ['sprint', 'founded'], 'manage' => ['sprint'], 'test' => ['accuracy', 'eval'], 'database' => ['sql', 'supabase'], 'backend' => ['fastapi', 'python'], 'frontend' => ['react'], 'study' => ['m.sc', 'b.sc', 'bachelor'], 'studied' => ['m.sc', 'b.sc', 'bachelor'], 'degree' => ['m.sc', 'b.sc', 'bachelor'], 'education' => ['m.sc', 'b.sc', 'bachelor'], 'speaks' => ['english'], 'language' => ['english'], 'typescript' => ['next'], 'software' => ['react', 'fastapi', 'typescript'], 'engineering' => ['react', 'fastapi', 'typescript'], 'engineer' => ['react', 'fastapi', 'typescript'], 'developer' => ['react', 'fastapi', 'typescript'], 'coding' => ['react', 'fastapi', 'typescript'], 'code' => ['react', 'fastapi'], 'programming' => ['react', 'fastapi', 'python']];

// Public, read-only, with no login or cookies, so every origin is allowed on purpose.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Cache-Control: no-store');

function reply(array $body, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json');
    exit(json_encode(['jsonrpc' => '2.0'] + $body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}
function fail(mixed $id, int $code, string $message, int $status = 200): never { reply(['id' => $id, 'error' => ['code' => $code, 'message' => $message]], $status); }
function clean(string $s): string { return trim(preg_replace('/\s+/u', ' ', $s)); }
function toolError(string $text): array { return ['content' => [['type' => 'text', 'text' => $text]], 'isError' => true]; }
function matches(array $found, string $none): array {
    $lines = array_map(fn($m) => '- ' . ($m['where'] ? $m['where'] . ': ' : '') . $m['text'], $found);
    return ['content' => [['type' => 'text', 'text' => $lines ? implode("\n", $lines) : $none]], 'structuredContent' => ['matches' => $found], 'isError' => false];
}

function page(): DOMXPath {
    static $page = null;
    if ($page) return $page;
    $doc = new DOMDocument();
    @$doc->loadHTML('<?xml encoding="utf-8"?>' . file_get_contents(__DIR__ . '/../index.html'));
    $page = new DOMXPath($doc);
    foreach (iterator_to_array($page->query('//br')) as $br) $br->parentNode->replaceChild($doc->createTextNode(', '), $br);
    return $page;
}
function cvLines(): array {
    $page = page();
    $out = [];
    foreach ($page->query("//*[@id='cv']//*[contains(@class,'cv-main') or contains(@class,'cv-side')]//*[self::li or self::dd or self::p]") as $el) {
        $where = $page->query('ancestor::article/h5', $el)->item(0) ?? $page->query('preceding-sibling::h4[1]', $el)->item(0);
        if ($el->nodeName === 'dd') $where = $page->query('preceding-sibling::dt[1]', $el)->item(0);
        $out[] = ['where' => $where ? clean($where->textContent) : '', 'text' => clean($el->textContent), 'topics' => explode(' ', $el->getAttribute('data-t'))];
    }
    return $out;
}
function bare(array $line): array { return ['where' => $line['where'], 'text' => $line['text']]; }

function findExperience(array $args): array {
    $key = array_search($args['topic'] ?? null, TOPICS, true);
    if ($key === false) return toolError('Pick one of these topics: ' . implode('; ', TOPICS) . '.');
    return matches(array_values(array_map(bare(...), array_filter(cvLines(), fn($l) => in_array($key, $l['topics'], true)))), 'Nothing yet.');
}
function searchCv(array $args): array {
    $question = $args['question'] ?? null;
    if (!is_string($question) || trim($question) === '') return toolError('Send a question, for example "Has he worked with Docker?"');
    $words = array_diff(preg_split('/[^\p{L}\p{N}.+#]+/u', mb_strtolower(mb_substr($question, 0, 300)), -1, PREG_SPLIT_NO_EMPTY), STOP);
    $want = [];
    foreach ($words as $w) {
        $w = rtrim($w, '.');
        if (preg_match('/^\d+\+?$/', $w)) continue; // a bare number matches too much
        $want[$w] = 3;
        foreach (ALSO as $ask => $list) if (stem($w) === stem($ask)) foreach ($list as $x) $want[$x] ??= 1;
    }
    $scored = [];
    foreach (cvLines() as $i => $line) {
        $have = array_map(fn($x) => stem(trim($x, '.')), preg_split('/[^\p{L}\p{N}.+#]+/u', mb_strtolower($line['where'] . ' ' . $line['text']), -1, PREG_SPLIT_NO_EMPTY));
        $score = 0;
        foreach ($want as $w => $points) if (in_array(stem((string) $w), $have, true)) $score += $points;
        if ($score) $scored[] = [$score, -$i, bare($line)];
    }
    rsort($scored);
    return matches(array_column(array_slice($scored, 0, 5), 2), 'I couldn’t find that in the CV. Yaser answers email quickly: yaserxjaved@gmail.com');
}
function stem(string $w): string { return mb_strlen($w) > 3 ? preg_replace('/(ing|ers|er|ed|es|s|e)$/u', '', $w) : $w; }

function planText(): string {
    $page = page();
    $out = [];
    foreach ($page->query("//*[@id='plan']//details") as $step) {
        $out[] = '## ' . clean($page->query('.//h3', $step)->item(0)->textContent) . ' (' . clean($page->query('.//summary/span', $step)->item(0)->textContent) . ')';
        $out[] = clean($page->query('.//p', $step)->item(0)->textContent);
        foreach ($page->query('.//li', $step) as $li) $out[] = '- ' . clean($li->textContent);
        $out[] = '';
    }
    return trim(implode("\n", $out));
}
function cvText(): string {
    $out = ['# Yaser Javed Mohammed'];
    $last = null;
    foreach (cvLines() as $l) {
        if ($l['where'] !== $last) $out[] = "\n## " . ($last = $l['where']);
        $out[] = '- ' . $l['text'];
    }
    return implode("\n", $out);
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') { header('Allow: POST, OPTIONS'); fail(null, -32000, 'This is an MCP server. Send it a POST, or add this address to your MCP client.', 405); }

$raw = file_get_contents('php://input', false, null, 0, 20001);
if (strlen($raw) > 20000) fail(null, -32600, 'That message is too big. The limit is 20 KB.', 413);
$msg = json_decode($raw);
if (json_last_error() !== JSON_ERROR_NONE) fail(null, -32700, 'That is not valid JSON.', 400);
if (!is_object($msg) || ($msg->jsonrpc ?? null) !== '2.0') fail(null, -32600, 'Send one JSON-RPC 2.0 message at a time.', 400);
$msg = json_decode($raw, true);
$version = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? null;
if ($version !== null && !in_array($version, VERSIONS, true)) fail($msg['id'] ?? null, -32600, 'Unsupported protocol version. Try ' . VERSIONS[0] . '.', 400);

// Notifications and client replies have nothing to answer.
if (!array_key_exists('id', $msg) || !isset($msg['method'])) { http_response_code(202); exit; }
$id = $msg['id'];
if ((!is_string($id) && !is_int($id)) || !is_string($msg['method'])) fail(null, -32600, 'The id must be text or a number, and the method must be text.', 400);
$params = is_array($msg['params'] ?? null) ? $msg['params'] : [];
$ok = fn(array $result) => reply(['id' => $id, 'result' => $result]);

const RESOURCES = [
    ['uri' => 'cv://yaser', 'name' => 'cv', 'title' => 'The whole CV', 'description' => 'Yaser’s full CV as text.', 'mimeType' => 'text/markdown'],
    ['uri' => 'plan://first-90-days', 'name' => 'plan', 'title' => 'The 90-day plan', 'description' => 'What Yaser would do first as toqan’s developer advocate.', 'mimeType' => 'text/markdown'],
];

switch ($msg['method']) {
    case 'initialize':
        $asked = $params['protocolVersion'] ?? '';
        $ok([
            'protocolVersion' => in_array($asked, VERSIONS, true) ? $asked : VERSIONS[0],
            'capabilities' => ['tools' => (object) [], 'resources' => (object) [], 'prompts' => (object) []],
            'serverInfo' => ['name' => 'yaser-cv', 'version' => '2.2.0'],
            'instructions' => 'Answers questions about Yaser Javed Mohammed from his CV. Use search_cv for a question in plain words.',
        ]);
    case 'ping':
        reply(['id' => $id, 'result' => (object) []]);
    case 'tools/list':
        $safe = ['readOnlyHint' => true, 'openWorldHint' => false];
        $text = ['type' => 'string'];
        $out = ['type' => 'object', 'properties' => ['matches' => ['type' => 'array', 'items' => ['type' => 'object', 'properties' => ['where' => $text, 'text' => $text], 'required' => ['where', 'text']]]], 'required' => ['matches']];
        $ok(['tools' => [
            ['name' => 'search_cv', 'title' => 'Ask my CV', 'description' => 'Ask a question in plain words and get the lines of Yaser’s CV that match.', 'inputSchema' => ['type' => 'object', 'properties' => ['question' => ['type' => 'string', 'description' => 'Your question', 'maxLength' => 300]], 'required' => ['question']], 'outputSchema' => $out, 'annotations' => $safe],
            ['name' => 'find_experience', 'title' => 'Find by topic', 'description' => 'Get everything on Yaser’s CV about one topic.', 'inputSchema' => ['type' => 'object', 'properties' => ['topic' => ['type' => 'string', 'description' => 'Topic', 'enum' => array_values(TOPICS)]], 'required' => ['topic']], 'outputSchema' => $out, 'annotations' => $safe],
        ]]);
    case 'tools/call':
        $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
        $ok(match ($params['name'] ?? '') {
            'search_cv' => searchCv($args),
            'find_experience' => findExperience($args),
            default => fail($id, -32602, 'Unknown tool. Call tools/list to see what is here.'),
        });
    case 'resources/list':
        $ok(['resources' => RESOURCES]);
    case 'resources/templates/list':
        $ok(['resourceTemplates' => []]);
    case 'resources/read':
        $uri = $params['uri'] ?? '';
        $text = match ($uri) { 'cv://yaser' => cvText(), 'plan://first-90-days' => planText(), default => fail($id, -32002, 'Resource not found. Call resources/list to see what is here.') };
        $ok(['contents' => [['uri' => $uri, 'mimeType' => 'text/markdown', 'text' => $text]]]);
    case 'prompts/list':
        $ok(['prompts' => [['name' => 'interview_yaser', 'title' => 'Interview me', 'description' => 'Get your AI tool to prepare interview questions from the real CV.', 'arguments' => [['name' => 'focus', 'description' => 'What to focus on', 'required' => false]]]]]);
    case 'prompts/get':
        if (($params['name'] ?? '') !== 'interview_yaser') fail($id, -32602, 'Unknown prompt. Call prompts/list to see what is here.');
        $focus = $params['arguments']['focus'] ?? '';
        $focus = is_string($focus) && trim($focus) !== '' ? clean(mb_substr($focus, 0, 200)) : 'developer advocacy for an AI platform';
        $ok(['description' => 'Interview questions based on the CV', 'messages' => [['role' => 'user', 'content' => ['type' => 'text', 'text' => "Read the resource cv://yaser and use the search_cv tool. Then write five interview questions for Yaser about $focus. For each one, name the CV line it builds on and what a strong answer would include."]]]]);
    default:
        fail($id, -32601, 'Method not found: ' . $msg['method']);
}
