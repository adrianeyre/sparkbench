# Share links use a packed form of the Circuit JSON; ids are short random strings

ADR-0009 puts the compressed Circuit JSON in the URL fragment. Plain JSON compressed too poorly: a typical 10-Component, 10-Wire Circuit made a fragment of about 1,400 characters, against a target of under 1,000. Two things cost the most. Object keys repeated in every item left deflate with many back-references, and random UUIDs can't be compressed at all.

So share links (only) hold a **packed** form of the saved Circuit: arrays in a fixed order instead of objects with keys, and references to Boards and Components by index instead of repeating their ids. The pipeline is still JSON → `deflate-raw` → base64url. Decoding unpacks to the normal `{ format, version, circuit }` wrapper and goes through the same validation and migration path as every other load. The packing describes one save-format version, so when the format changes, the old unpacker stays and migrations carry its output forward. JSON exports and local saves keep the plain, readable form.

Ids made by the app are random 12-character base64url strings (72 bits) rather than UUIDs (122 bits). They are a third of the length, and still far too large to collide within one Circuit. Imported ids can be any non-empty string up to 200 characters, so this is not part of the format.
