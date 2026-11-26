## BZW Grammar

This repository holds a tree-sitter grammar for BZFlag maps. Documentation for this format can be found on the [BZFlag wiki](https://wiki.bzflag.org/).

A Zed extension that uses this parser can be found [here](https://github.com/TheGiraffe3/zed-bzw-highlighter).

If you want to develop your own extension for a different editor, here is a list of exposed node types:
- `object`: the top-level identifier for a map object, such as `box`.
- `keyword`: a single word that provides data to the object, such as `position` or `size`.
- `value`: a token that bzfs uses after a keyword to figure out what to do with it. In `position 0 0 0`, each of the three zeroes are a `value`.
- `singletoken`: a single word such as `shootthrough` that will not have a value and can be highlighted differently.
- `bzdbvariable`: any word that begins with `_` is presumed to be a BZDB variable.
- `end`: all types of end token (`end`, `enddef`, `endface`). You probably want this highlighted the same as `object`, but it doesn't have to be.
- `comment`: in a line that contains a `#`, the character and all characters after it to the end of the line. These characters will be ignored by bzfs, so `comment`s should be gray.

In the Zed extension linked above, I use blue for `object`s and `end` tokens, orange for `keyword`, green for `value`, and red for `singletoken` and `bzdbvariable`. These are the colors that felt best to me, but you don't necessarily have to use them.

Code in this repository is licensed under the MIT. Contributions welcome!

If you have developed a BZFlag plugin that adds a new zone that you want highlighted as an object, simply add it to the OBJECTS array in grammar.js, along with the plugin name and author. Alternatively, open an issue requesting its addition.
