"""版本、稳定页标识、交付选项。0.5 输入无须预处理即可继续使用。"""
from copy import deepcopy
from hashlib import sha256
import re


def require(ok, message):
    if not ok:
        raise ValueError(message)


def fields(obj, required, optional=""):
    require(isinstance(obj, dict), "需要一个对象")
    missing = set(required.split()) - obj.keys()
    extra = obj.keys() - set((required + " " + optional).split())
    require(not missing, f"缺少字段 {sorted(missing)}")
    require(not extra, f"未知字段 {sorted(extra)}")


def label(value):
    require(isinstance(value, str) and value.strip(), "文字不能为空")
    return value


def enum(value, choices):
    require(isinstance(value, str) and value in choices.split(), f"仅支持 {choices}")
    return value


def identifier(value):
    require(re.fullmatch(r"[\w-]{1,80}", label(value)), "标识只能使用文字、数字、下划线和连字符，最长 80 字")
    return value


def seconds(value):
    require(type(value) is int and 1 <= value <= 86400, "时长应为 1–86400 整秒")


def export_options(options):
    fields(options, "", "pages steps notes width seconds")
    for field in ("steps", "notes"):
        if field in options:
            require(type(options[field]) is bool, f"{field} 需要布尔值")
    if "width" in options:
        width = options["width"]
        require(type(width) is int and 320 <= width <= 7680, "导出宽度应为 320–7680")
    if "seconds" in options:
        seconds(options["seconds"])
    if "pages" in options:
        require(re.fullmatch(r"[1-9]\d*(?:-[1-9]\d*)?(?:,[1-9]\d*(?:-[1-9]\d*)?)*", label(options["pages"])),
                "页码示例 1,3-5")


def normalize(data):
    """返回独立副本。首次按标题分配稳定标识，编辑工具将其写入下一版本。"""
    fields(data, "title style slides",
           "schemaVersion colors theme density chapters navigation motion presenter export metadata")
    deck = deepcopy(data)
    version = deck.get("schemaVersion", 1)
    require(type(version) is int and version == 1, "不支持的 schemaVersion，请使用 1 或省略")
    deck["schemaVersion"] = 1
    label(deck["title"])
    enum(deck["style"], "keynote insight technical executive")
    enum(deck.get("density", "comfortable"), "dense comfortable spacious")
    enum(deck.get("motion", "smooth"), "none minimal smooth expressive technical cinematic")
    nav = deck.get("navigation", {})
    fields(nav, "", "view")
    enum(nav.get("view", "slide"), "slide scroll overview")
    presenter = deck.get("presenter", {})
    fields(presenter, "", "duration")
    if "duration" in presenter:
        seconds(presenter["duration"])
    export_options(deck.get("export", {}))
    meta = deck.get("metadata", {})
    fields(meta, "", "author date project")
    for val in meta.values():
        label(val)
    chapters = deck.get("chapters", [])
    require(isinstance(chapters, list), "chapters 需要数组")
    known = set()
    for chapter in chapters:
        fields(chapter, "id title")
        label(chapter["title"])
        key = identifier(chapter["id"])
        require(key not in known, f"章节标识重复 {key}")
        known.add(key)
    slides = deck["slides"]
    require(isinstance(slides, list) and 1 <= len(slides) <= 200, "演示稿应有 1–200 页")
    used = set()
    for i, page in enumerate(slides, 1):
        require(isinstance(page, dict), f"第 {i} 页需要对象")
        title = label(page.get("title"))
        if "id" in page:
            key = identifier(page["id"])
        else:
            stem = "p-" + sha256(title.encode("utf-8")).hexdigest()[:12]
            key = stem
            serial = 1
            while key in used:
                serial += 1
                key = f"{stem}-{serial}"
        require(key not in used, f"第 {i} 页标识重复 {key}")
        page["id"] = key
        used.add(key)
        if "chapter" in page:
            require(identifier(page["chapter"]) in known, f"第 {i} 页引用了未知章节")
        if "duration" in page:
            seconds(page["duration"])
        enum(page.get("transition", "auto"), "auto none fade slide push zoom wipe morph")
        if "evidence" in page:
            require(isinstance(page["evidence"], list), "证据索引需要数组")
            for ref in page["evidence"]:
                label(ref)
        for field in ("fallback", "notes", "source"):
            if field in page:
                label(page[field])
    return deck
