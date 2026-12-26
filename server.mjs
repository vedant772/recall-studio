import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
const files={"/":"index.html","/style.css":"style.css","/src/app.mjs":"src/app.mjs","/src/model.mjs":"src/model.mjs","/src/seed.mjs":"src/seed.mjs"};
const types={html:"text/html",css:"text/css",mjs:"text/javascript"};
const server=createServer(async(req,res)=>{
  const path=files[new URL(req.url,"http://localhost").pathname];
  if(!path){res.writeHead(404);res.end("Not found");return;}
  try{const content=await readFile(new URL(path,import.meta.url));res.writeHead(200,{"Content-Type":types[path.split(".").pop()]+"; charset=utf-8"});res.end(content);}
  catch{res.writeHead(500);res.end("Unable to load file");}
});
server.listen(Number(process.env.PORT||3000),"127.0.0.1",()=>console.log("Recall Studio: http://127.0.0.1:"+server.address().port));
