"""为并行浏览器测试提供静态资源。"""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class AssetServer(ThreadingHTTPServer):
    request_queue_size = 64


if __name__ == "__main__":
    assets = Path(__file__).resolve().parents[1] / "plugins" / "yi-ui" / "assets"
    handler = partial(SimpleHTTPRequestHandler, directory=assets)
    with AssetServer(("127.0.0.1", 4385), handler) as server:
        server.serve_forever()
