// Public UI gestures for Column Management V2; no direct config/state mutation.
async function setColumnWidth(frame,key,value){
 await frame.locator(`[data-column-more="${key}"]`).click();
 await frame.locator('[data-cm-action=width]').click();
 await frame.locator(`[data-width-col="${key}"]`).fill(String(value));
 await frame.locator('.cm-width-form button[type=submit]').click();
}
async function setColumnVisibility(frame,key,visible){
 const button=frame.locator(`[data-show-col="${key}"]`);
 if((await button.getAttribute('aria-pressed'))!==String(visible))await button.click();
}
async function resetColumnWidths(frame){
 await frame.locator('[data-global-more]').click();
 await frame.locator('[data-cm-action=reset-widths]').click();
}
module.exports={setColumnWidth,setColumnVisibility,resetColumnWidths};
