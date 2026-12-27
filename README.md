# Hello toqan

Live: [yaserjaved.cv/hello-toqan](https://yaserjaved.cv/hello-toqan/)

![Hello toqan: a paper canal street in Amsterdam](docs/screenshot.jpg)

My application for the Developer Advocate role at toqan, made as a web page. I tried the first five minutes of toqan router as a new developer, wrote down what stopped me, and built an MCP server that answers questions about my CV.

I'm not part of toqan or Prosus.

## The test

The boat is my first request. Each lock shows what I got, what I expected and what I'd change. I tested from outside, without a key, on 22 and 23 December 2026, so some of it may be fixed by now.

![The first lock open, with the request, the error and a suggested fix](docs/canal.jpg)

## The MCP server

`site/mcp/index.php` is a small, read-only MCP server over Streamable HTTP. It has two tools, two resources and one prompt, and no dependencies. It reads the CV and the 90-day plan straight from the page, so there is only one copy of the facts.

The page has its own MCP client. It asks the server what it offers, builds the buttons and the form from that, and shows the raw messages next to the answer.

![Asking the CV a question through MCP](docs/mcp.jpg)

You can use it from your own AI tool. Add this address as a remote MCP server, no key needed:

```
https://yaserjaved.cv/hello-toqan/mcp/
```

Or ask it something from a terminal:

```bash
curl https://yaserjaved.cv/hello-toqan/mcp/ \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_cv","arguments":{"question":"Can he run a workshop?"}}}'
```

## The paper

Every house, boat and tree is drawn with Python. `art/paper.py` makes the torn edges, creases and shadows, and `art/draw.py` cuts the shapes.

The page ends with a small game: pull the boat in.

![Pulling the boat to the quay at night](docs/ending.jpg)

<p align="center"><img src="docs/mobile.jpg" width="280" alt="Hello toqan on a phone"></p>

## Run it

The page has no build step. PHP serves both the page and the MCP server:

```bash
php -S localhost:8000 -t site
```

To redraw the art:

```bash
pip install numpy pillow scipy
cd art && python draw.py
```

The browser checks use Playwright. This one plays the ending at ten screen sizes and saves screenshots:

```bash
npm install && npx playwright install chromium
mkdir shots && node art/near.mjs shots
```

## Stack

HTML, CSS and JavaScript without a framework, PHP for the MCP server, Python for the art, Playwright for the checks. The fonts are Newsreader and Geist, under the Open Font License.
