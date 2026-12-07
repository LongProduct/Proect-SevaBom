const fs=require('fs'),path=require('path'),sync=fs.writeFileSync,asyncWrite=fs.promises.writeFile;
function target(file){if(typeof file!=='string')return file;const full=path.resolve(file);return full.startsWith(path.join(process.cwd(),'tests')+path.sep)||/^(?:[A-Z_]*TEST_REPORT)\.html$/.test(file)?path.join(process.env.SEVAGO_RESULT_DIR||'/tmp/sevago-tabs05-regression',path.basename(file)):file;}
fs.writeFileSync=function(file,...args){return sync.call(this,target(file),...args)};fs.promises.writeFile=function(file,...args){return asyncWrite.call(this,target(file),...args)};
