// Test-only adapter: existing legacy suites expect the built-in ?legacy bootstrap.
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const launch=chromium.launch.bind(chromium),wrapped=new WeakSet();
function page(p){if(wrapped.has(p))return p;wrapped.add(p);const goto=p.goto.bind(p);p.goto=(url,options)=>{try{const u=new URL(url);if(u.origin===new URL(process.env.SEVAGO_TEST_URL).origin&&!u.pathname.startsWith('/backups/')){u.searchParams.set('legacy','1');url=u.href;}}catch{}return goto(url,options);};return p;}
function context(c){const newPage=c.newPage.bind(c);c.newPage=async(...a)=>page(await newPage(...a));return c;}
chromium.launch=async(...a)=>{const b=await launch(...a),nc=b.newContext.bind(b),np=b.newPage.bind(b);b.newContext=async(...a)=>context(await nc(...a));b.newPage=async(...a)=>page(await np(...a));return b;};
