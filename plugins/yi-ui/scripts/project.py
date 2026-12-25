"""解析目标框架。脚本只读项目依赖，不安装软件包或重写锁文件。"""
import argparse
import json
import re


DEFAULT_VERSIONS = {"react": "19", "vue": "3.5"}
VERSION_RULES = {
    "react": r"(?:19(?:\.(?:0|[1-9]\d*))?|18\.(?:[2-9]|[1-9]\d+))(?:\.(?:0|[1-9]\d*))?",
    "vue": r"3\.5(?:\.(?:0|[1-9]\d*))?",
}


def framework_flags(parser):
    # 同时支持全局参数和子命令末尾的参数，未设置的子命令参数不覆盖全局选择。
    parser.add_argument("--framework", choices=tuple(DEFAULT_VERSIONS), default=argparse.SUPPRESS,
                        help="选择目标框架，缺省时读取项目配置和 package.json")
    parser.add_argument("--framework-version", default=argparse.SUPPRESS,
                        help="目标版本，如 18.2.0、19、3.5.0。仅 project init 保存选择，不改动依赖")
    return parser


def read_package(project):
    path = project / "package.json"
    if not path.is_file():
        return {}, {}
    manifest = json.loads(path.read_text(encoding="utf-8"))
    fields = ("peerDependencies", "devDependencies", "dependencies")
    if not isinstance(manifest, dict) or any(not isinstance(manifest.get(k, {}), dict) for k in fields):
        raise ValueError(f"{path} 的依赖声明必须为 JSON 对象")
    return manifest, {key: value for field in fields for key, value in manifest.get(field, {}).items()}


def resolve_framework(project, config, framework=None, version=None):
    _, packages = read_package(project)
    declared = {key: packages[key] for key in DEFAULT_VERSIONS if key in packages}
    if not declared:
        for meta, runtime in (("next", "react"), ("nuxt", "vue")):
            if meta in packages:
                declared[runtime] = None
    warnings = []
    if framework is None:
        framework = config.get("framework")
    if framework is None:
        if len(declared) > 1:
            warnings.append("项目同时声明 React 和 Vue，默认以 React 预览。可用 --framework 指定。")
        framework = "vue" if set(declared) == {"vue"} else "react"
    if version is None and framework == config.get("framework"):
        version = config.get("frameworkVersion")
    rule = VERSION_RULES[framework]
    if version is not None and not re.fullmatch(rule, version, re.ASCII):
        raise ValueError(f"{framework} 目标版本无效：{version}。支持 React 18.2 及以上的 18.x、19.x 或 Vue 3.5.x，请填数字版本。")

    # 只采纳明确的数字版本或常见 ^ / ~ 范围的下界。工作区引用、复合范围等保留原文供核对。
    spec = declared.get(framework)
    detected = re.fullmatch(r"[\^~]?(" + rule + ")", spec, re.ASCII) if isinstance(spec, str) else None
    if declared and framework not in declared:
        warnings.append(f"package.json 只声明了 {', '.join(declared)}，当前目标为 {framework}。未改动依赖。")
    elif framework in packages and not detected:
        warnings.append(f"无法确认 {framework}@{spec} 是否符合支持范围，请核对项目锁文件。未改动依赖。")
    elif detected and version and not (detected[1] + ".").startswith(version + "."):
        warnings.append(f"目标为 {framework}@{version}，项目声明为 {spec}。请核对锁文件，未改动依赖。")
    return {"framework": framework,
            "frameworkVersion": version or (detected[1] if detected else DEFAULT_VERSIONS[framework])}, warnings
