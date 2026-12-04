export const STYLES = `
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#313338;color:#dbdee1;font:15px/1.4 "gg sans","Segoe UI",system-ui,sans-serif}
header{padding:16px 24px;background:#2b2d31;border-bottom:1px solid #1e1f22;position:sticky;top:0}
header h1{margin:0;font-size:18px;color:#fff}header p{margin:4px 0 0;color:#949ba4;font-size:13px}
main{padding:16px 24px;max-width:960px;margin:0 auto}
.msg{display:flex;gap:16px;padding:2px 0}
.msg.head{margin-top:16px}
.avatar{width:40px;height:40px;border-radius:50%;flex:none;background:#1e1f22}
.gutter{width:40px;flex:none}
.name{font-weight:600;color:#fff}.tag{background:#5865f2;color:#fff;font-size:10px;padding:1px 4px;border-radius:3px;margin-left:6px;vertical-align:middle}
.time{color:#949ba4;font-size:12px;margin-left:8px}
.body{min-width:0;overflow-wrap:anywhere}
pre{background:#2b2d31;border:1px solid #1e1f22;border-radius:4px;padding:8px;overflow:auto;margin:4px 0}
code{background:#2b2d31;border-radius:3px;padding:1px 4px;font-family:ui-monospace,monospace}
.mention{background:#5865f24d;color:#c9cdfb;border-radius:3px;padding:0 2px}
a{color:#00a8fc}.emoji{height:22px;vertical-align:middle}
.att img{max-width:400px;max-height:300px;border-radius:6px;margin-top:4px;display:block}
.embed{border-left:4px solid var(--c,#4f545c);background:#2b2d31;border-radius:4px;padding:8px 12px;margin-top:4px;max-width:520px}
.embed h3{margin:0 0 4px;font-size:15px;color:#fff}.field{margin-top:6px}.field b{display:block;font-size:13px;color:#fff}
`;
