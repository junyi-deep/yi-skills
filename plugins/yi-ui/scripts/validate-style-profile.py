import argparse
from pathlib import Path
import sys

import yaml

from yi_ui import validate_profile

parser = argparse.ArgumentParser(description="校验 yi-ui 风格档案及其 CSS 设计变量。")
parser.add_argument("directory", type=Path)
try:
    data = validate_profile(parser.parse_args().directory)
except (OSError, ValueError, yaml.YAMLError) as error:
    sys.exit(str(error))
print(f"已校验 {data['id']}@{data['version']}")
