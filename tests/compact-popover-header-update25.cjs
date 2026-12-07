const {chromium}=require(process.env.SEVAGO_PLAYWRIGHT || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

const variants=[
 ['filter','#filter',640],
 ['sort','#sort',620],
 ['group','#group',420],
 ['columns','#columns',480],
 ['formatting','#more-tools',940],
 ['exportPanel','#export-data',360]
];
const properties=['display','position','width','height','paddingTop','paddingRight','paddingBottom','paddingLeft','fontFamily','fontSize','fontWeight','lineHeight','color','backgroundColor','border','borderRadius','overflowX','overflowY'];

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(process.env.SEVAGO_TEST_URL || 'http://127.0.0.1:5173');
  await page.evaluate(()=>SEVAGO_PLAYGROUND.ready.then(()=>true));
  const frame=page.frameLocator('.workspace iframe');
  const popover=frame.locator('.popover-compact');
  const audit={};
  async function open(trigger,byDom=false){
   const click=selector=>byDom?frame.locator(selector).evaluate(el=>el.click()):frame.locator(selector).click();
   await click(trigger);
   if(trigger==='#more-tools')await click('[data-menu=rules]');
   await popover.waitFor();
  }
  async function closeByEscape(){
   await popover.locator('.popover-head strong').press('Escape');
   await popover.waitFor({state:'hidden'});
  }
  for(const viewport of [{width:1440,height:1000},{width:680,height:640}]){
   await page.setViewportSize(viewport);
   for(const [name,trigger,width] of variants){
    await open(trigger,viewport.width<1000);
    const dimensions=await popover.evaluate(el=>{
     const head=el.querySelector('.popover-head'),title=head.querySelector('strong');
     const footer=el.querySelector('.filter-footer,.rule-manager-footer,.panel-actions');
     const headStyle=getComputedStyle(head),titleStyle=getComputedStyle(title);
     const bodyStyle=getComputedStyle(el.querySelector('.popover-content'));
     return {
      header:[head.offsetHeight,headStyle.padding,headStyle.borderBottomWidth],
      title:[titleStyle.fontSize,titleStyle.fontWeight,titleStyle.color],
      footer:getComputedStyle(footer).padding,body:[bodyStyle.paddingLeft,bodyStyle.paddingRight],
      width:el.offsetWidth,viewport:innerWidth,close:head.querySelector('[data-close-pop]')!==null,
      controls:[...el.querySelectorAll('.control')].filter(c=>c.getClientRects().length).map(c=>c.offsetHeight)
     };
    });
    assert.deepEqual(dimensions.header,[38,'16px 16px 0px','0px'],name);
    assert.deepEqual(dimensions.title,['12px','500','rgb(102, 112, 133)'],name);
    assert.deepEqual(dimensions.body,['16px','16px'],name);
    assert.equal(dimensions.footer,'8px',name);
    assert.equal(dimensions.width,Math.min(width,dimensions.viewport-16),name);
    assert.equal(dimensions.close,false,name);
    assert(dimensions.controls.every(size=>size===32),name);
    if(viewport.width===1440&&process.env.SEVAGO_POPOVER_AUDIT){
     audit[name]=await popover.evaluate((el,properties)=>{
      const {x,y,width,height}=el.getBoundingClientRect(),style=getComputedStyle(el);
      return {
       selector:'section.popover.popover-compact',rect:{x,y,width,height},
       computed:Object.fromEntries(properties.map(key=>[key,style[key]])),text:el.innerText.slice(0,500)
      };
     },properties);
     audit[name].image='data:image/png;base64,'+(await popover.screenshot()).toString('base64');
    }
    await closeByEscape();
   }
  }
  console.log('PASS all six popovers at 1440px and 680px, including widths, padding and Escape');

  await page.setViewportSize({width:1440,height:1000});
  const config=()=>page.evaluate(()=>SEVAGO_PLAYGROUND.snapshot().table.config);
  const before=await config();
  await open('#sort');
  await frame.locator('#add-sort').click();
  assert.equal(await frame.locator('.sort-row').count(),1);
  await page.getByRole('heading',{name:'Master Table Demo',exact:true}).click();
  await popover.waitFor({state:'hidden'});
  assert.deepEqual((await config()).sorts,before.sorts);
  await open('#sort');
  await frame.locator('#add-sort').click();
  await frame.locator('#apply-sort').click();
  assert.equal((await config()).sorts.length,1);
  await open('#group');
  await frame.locator('#group-first').selectOption('ttOrder');
  await closeByEscape();
  assert.deepEqual((await config()).groups,before.groups);
  await open('#group');
  await frame.locator('#group-first').selectOption('ttOrder');
  await frame.locator('#group-apply').click();
  assert.deepEqual((await config()).groups,['ttOrder']);
  console.log('PASS Sort and Group keep draft on edit, discard on dismiss and commit on Apply');

  await frame.locator('#search-settings').click();
  const search=frame.locator('.search-options-popover');
  assert(await search.locator('.popover-head [data-close-pop]').isVisible());
  assert.equal(await search.evaluate(el=>el.classList.contains('popover-compact')),false);
  await search.locator('[data-close-pop]').click();
  await page.evaluate(()=>{
   SEVAGO_IMAGE_PREVIEW.open({images:SEVAGO_PLAYGROUND_IMAGES});
  });
  const viewer=page.locator('.sevago-image-modal');
  assert.equal(await viewer.evaluate(el=>el.offsetHeight),740);
  assert(await viewer.locator('[data-image-close]').isVisible());
  await viewer.locator('[data-image-close]').click();
  assert.deepEqual(errors,[]);
  console.log('PASS Search options and Image Viewer retain original layout and close buttons');

  if(process.env.SEVAGO_POPOVER_AUDIT)await fs.writeFile(process.env.SEVAGO_POPOVER_AUDIT,JSON.stringify(audit));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
