async function _createMicroPythonModule(moduleArg={}){var Module=moduleArg;var ENVIRONMENT_IS_WEB=!!globalThis.window;var ENVIRONMENT_IS_WORKER=!!globalThis.WorkerGlobalScope;var ENVIRONMENT_IS_NODE=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(ENVIRONMENT_IS_NODE){const{createRequire}=await(import("node:module"));var require=createRequire(import.meta.url)}var quit_=(status,toThrow)=>{throw toThrow};var _scriptName=import.meta.url;var scriptDirectory="";function locateFile(path){if(Module["locateFile"])return Module["locateFile"](path,scriptDirectory);return scriptDirectory+path}var readAsync,readBinary;if(ENVIRONMENT_IS_NODE){var fs=require("node:fs");if(_scriptName.startsWith("file:"))scriptDirectory=require("node:path").dirname(require("node:url").fileURLToPath(_scriptName))+"/";readBinary=filename=>{filename=isFileURI(filename)?new URL(filename):filename;var ret=fs.readFileSync(filename);return ret};readAsync=async(filename,binary=true)=>{filename=isFileURI(filename)?new URL(filename):filename;var ret=fs.readFileSync(filename,binary?void 0:"utf8");return ret};if(process.argv.length>1)process.argv[1].replace(/\\/g,"/");process.argv.slice(2);quit_=(status,toThrow)=>{process.exitCode=status;throw toThrow}}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){try{scriptDirectory=new URL(".",_scriptName).href}catch{}if(ENVIRONMENT_IS_WORKER)readBinary=url=>{var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.responseType="arraybuffer";xhr.send(null);return new Uint8Array(xhr.response)};readAsync=async url=>{if(isFileURI(url))return new Promise((resolve,reject)=>{var xhr=new XMLHttpRequest;xhr.open("GET",url,true);xhr.responseType="arraybuffer";xhr.onload=()=>{if(xhr.status==200||xhr.status==0&&xhr.response){resolve(xhr.response);return}reject(xhr.status)};xhr.onerror=reject;xhr.send(null)});var response=await fetch(url,{credentials:"same-origin"});if(response.ok)return response.arrayBuffer();throw new Error(response.status+" : "+response.url)}}var out=console.log.bind(console);var err=console.error.bind(console);var ABORT=false;var EXITSTATUS;var isFileURI=filename=>filename.startsWith("file://");class EmscriptenEH{}class EmscriptenSjLj extends EmscriptenEH{}function getMemoryBuffer(){return wasmMemory.buffer}function updateMemoryViews(){if(HEAP8?.buffer?.resizable)return;var b=getMemoryBuffer();HEAP8=new Int8Array(b);HEAP16=new Int16Array(b);Module["HEAPU8"]=HEAPU8=new Uint8Array(b);HEAP32=new Int32Array(b);HEAPU32=new Uint32Array(b);HEAPF32=new Float32Array(b);HEAPF64=new Float64Array(b);HEAP64=new BigInt64Array(b)}function preRun(){var preRun=Module["preRun"];if(preRun){if(typeof preRun==="function")preRun=[preRun];onPreRuns.push(...preRun)}callRuntimeCallbacks(onPreRuns)}function initRuntime(){0;if(!Module["noFSInit"]&&!FS.initialized)FS.init();TTY.init();wasmExports["Qa"]();FS.ignorePermissions=false}function postRun(){var postRun=Module["postRun"];if(postRun){if(typeof postRun==="function")postRun=[postRun];onPostRuns.push(...postRun)}callRuntimeCallbacks(onPostRuns)}function abort(what){Module["onAbort"]?.(what);what=`Aborted(${what})`;err(what);ABORT=true;what+=". Build with -sASSERTIONS for more info.";throw new WebAssembly.RuntimeError(what)}var wasmBinaryFile;function findWasmBinary(){if(Module["locateFile"])return locateFile("micropython.wasm");return new URL("micropython.wasm",import.meta.url).href}function getBinarySync(file){if(readBinary)return readBinary(file);throw"both async and sync fetching of the wasm failed"}async function getWasmBinary(binaryFile){if(true)try{var response=await readAsync(binaryFile);return new Uint8Array(response)}catch{}return getBinarySync(binaryFile)}async function instantiateArrayBuffer(binaryFile,imports){try{var binary=await getWasmBinary(binaryFile);var instance=await WebAssembly.instantiate(binary,imports);return instance}catch(reason){err(`failed to asynchronously prepare wasm: ${reason}`);abort(reason)}}async function instantiateAsync(binary,binaryFile,imports){if(!binary&&!isFileURI(binaryFile)&&!ENVIRONMENT_IS_NODE)try{var response=fetch(binaryFile,{credentials:"same-origin"});var instantiationResult=await WebAssembly.instantiateStreaming(response,imports);return instantiationResult}catch(reason){err(`wasm streaming compile failed: ${reason}`);err("falling back to ArrayBuffer instantiation")}return instantiateArrayBuffer(binaryFile,imports)}function getWasmImports(){var imports={a:wasmImports};return imports}class ExitStatus{name="ExitStatus";constructor(status){this.message=`Program terminated with exit(${status})`;this.status=status}}var HEAP8;var callRuntimeCallbacks=callbacks=>{while(callbacks.length>0)callbacks.shift()(Module)};var onPostRuns=[];var onPreRuns=[];var dynCalls={};var noExitRuntime=true;var stackRestore=val=>__emscripten_stack_restore(val);var stackSave=()=>_emscripten_stack_get_current();var PATH={isAbs:path=>path.charAt(0)==="/",splitPath:filename=>/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(filename).slice(1),normalizeArray:(parts,allowAboveRoot)=>{var up=0;for(var i=parts.length-1;i>=0;i--){var last=parts[i];if(last===".")parts.splice(i,1);else if(last===".."){parts.splice(i,1);up++}else if(up){parts.splice(i,1);up--}}if(allowAboveRoot)for(;up;up--)parts.unshift("..");return parts},normalize:path=>{var isAbsolute=PATH.isAbs(path),trailingSlash=path.slice(-1)==="/";path=PATH.normalizeArray(path.split("/").filter(p=>!!p),!isAbsolute).join("/");if(!path&&!isAbsolute)path=".";if(path&&trailingSlash)path+="/";return(isAbsolute?"/":"")+path},dirname:path=>{var result=PATH.splitPath(path),root=result[0],dir=result[1];if(!root&&!dir)return".";if(dir)dir=dir.slice(0,-1);return root+dir},basename:path=>path&&path.match(/([^\/]+|\/)\/*$/)[1],join:(...paths)=>PATH.normalize(paths.join("/")),join2:(l,r)=>PATH.normalize(l+"/"+r)};var initRandomFill=()=>{if(ENVIRONMENT_IS_NODE){var nodeCrypto=require("node:crypto");return view=>(nodeCrypto.randomFillSync(view),0)}return view=>(crypto.getRandomValues(view),0)};var randomFill=view=>(randomFill=initRandomFill())(view);var PATH_FS={resolve:(...args)=>{var resolvedPath="",resolvedAbsolute=false;for(var i=args.length-1;i>=-1&&!resolvedAbsolute;i--){var path=i>=0?args[i]:FS.cwd();if(typeof path!=="string")throw new TypeError("Arguments to path.resolve must be strings");else if(!path)return"";resolvedPath=path+"/"+resolvedPath;resolvedAbsolute=PATH.isAbs(path)}resolvedPath=PATH.normalizeArray(resolvedPath.split("/").filter(p=>!!p),!resolvedAbsolute).join("/");return(resolvedAbsolute?"/":"")+resolvedPath||"."},relative:(from,to)=>{from=PATH_FS.resolve(from).slice(1);to=PATH_FS.resolve(to).slice(1);function trim(arr){var start=0;for(;start<arr.length;start++)if(arr[start]!=="")break;var end=arr.length-1;for(;end>=0;end--)if(arr[end]!=="")break;if(start>end)return[];return arr.slice(start,end-start+1)}var fromParts=trim(from.split("/"));var toParts=trim(to.split("/"));var length=Math.min(fromParts.length,toParts.length);var samePartsLength=length;for(var i=0;i<length;i++)if(fromParts[i]!==toParts[i]){samePartsLength=i;break}var outputParts=[];for(i=samePartsLength;i<fromParts.length;i++)outputParts.push("..");outputParts=outputParts.concat(toParts.slice(samePartsLength));return outputParts.join("/")}};var UTF8Decoder=globalThis.TextDecoder&&new TextDecoder;var findStringEnd=(heapOrArray,idx,maxBytesToRead,ignoreNul)=>{var maxIdx=idx+maxBytesToRead;if(ignoreNul)return maxIdx;while(heapOrArray[idx]&&!(idx>=maxIdx))++idx;return idx};var UTF8ArrayToString=(heapOrArray,idx=0,maxBytesToRead,ignoreNul)=>{var endPtr=findStringEnd(heapOrArray,idx,maxBytesToRead,ignoreNul);if(endPtr-idx>16&&heapOrArray.buffer&&UTF8Decoder)return UTF8Decoder.decode(heapOrArray.subarray(idx,endPtr));var str="";while(idx<endPtr){var u0=heapOrArray[idx++];if(!(u0&128)){str+=String.fromCharCode(u0);continue}var u1=heapOrArray[idx++]&63;if((u0&224)==192){str+=String.fromCharCode((u0&31)<<6|u1);continue}var u2=heapOrArray[idx++]&63;if((u0&240)==224)u0=(u0&15)<<12|u1<<6|u2;else u0=(u0&7)<<18|u1<<12|u2<<6|heapOrArray[idx++]&63;if(u0<65536)str+=String.fromCharCode(u0);else{var ch=u0-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}}return str};var FS_stdin_getChar_buffer=[];var lengthBytesUTF8=str=>{var len=0;for(var i=0;i<str.length;++i){var c=str.charCodeAt(i);if(c<=127)len++;else if(c<=2047)len+=2;else if(c>=55296&&c<=57343){len+=4;++i}else len+=3}return len};var stringToUTF8Array=(str,heap,outIdx,maxBytesToWrite)=>{if(!(maxBytesToWrite>0))return 0;var startIdx=outIdx;var endIdx=outIdx+maxBytesToWrite-1;for(var i=0;i<str.length;++i){var u=str.codePointAt(i);if(u<=127){if(outIdx>=endIdx)break;heap[outIdx++]=u}else if(u<=2047){if(outIdx+1>=endIdx)break;heap[outIdx++]=192|u>>6;heap[outIdx++]=128|u&63}else if(u<=65535){if(outIdx+2>=endIdx)break;heap[outIdx++]=224|u>>12;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63}else{if(outIdx+3>=endIdx)break;heap[outIdx++]=240|u>>18;heap[outIdx++]=128|u>>12&63;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63;i++}}heap[outIdx]=0;return outIdx-startIdx};var intArrayFromString=(stringy,dontAddNull,length)=>{var len=length>0?length:lengthBytesUTF8(stringy)+1;var u8array=new Array(len);var numBytesWritten=stringToUTF8Array(stringy,u8array,0,u8array.length);if(dontAddNull)u8array.length=numBytesWritten;return u8array};var FS_stdin_getChar=()=>{if(!FS_stdin_getChar_buffer.length){var result=null;if(ENVIRONMENT_IS_NODE){var buf=Buffer.alloc(256);var bytesRead=0;try{bytesRead=fs.readSync(process.stdin.fd,buf,0,256)}catch(e){if(e.toString().includes("EOF"))bytesRead=0;else throw e}if(bytesRead>0)result=buf.toString("utf-8",0,bytesRead)}else if(globalThis.window?.prompt){result=window.prompt("Input: ");if(result!==null)result+="\n"}if(!result)return null;FS_stdin_getChar_buffer=intArrayFromString(result,true)}return FS_stdin_getChar_buffer.shift()};var TTY={ttys:[],init(){},shutdown(){},register(dev,ops){TTY.ttys[dev]={input:[],output:[],ops};FS.registerDevice(dev,TTY.stream_ops)},stream_ops:{open(stream){var tty=TTY.ttys[stream.node.rdev];if(!tty)throw new FS.ErrnoError(43);stream.tty=tty;stream.seekable=false},close(stream){stream.tty.ops.fsync(stream.tty)},fsync(stream){stream.tty.ops.fsync(stream.tty)},read(stream,buffer,offset,length,pos){if(!stream.tty||!stream.tty.ops.get_char)throw new FS.ErrnoError(60);var bytesRead=0;for(var i=0;i<length;i++){var result;try{result=stream.tty.ops.get_char(stream.tty)}catch(e){throw new FS.ErrnoError(29)}if(result===void 0&&!bytesRead)throw new FS.ErrnoError(6);if(result===null||result===void 0)break;bytesRead++;buffer[offset+i]=result;if(result===10)break}if(bytesRead)stream.node.atime=Date.now();return bytesRead},write(stream,buffer,offset,length,pos){if(!stream.tty||!stream.tty.ops.put_char)throw new FS.ErrnoError(60);try{for(var i=0;i<length;i++)stream.tty.ops.put_char(stream.tty,buffer[offset+i])}catch(e){throw new FS.ErrnoError(29)}if(length)stream.node.mtime=stream.node.ctime=Date.now();return i}},default_tty_ops:{get_char(tty){return FS_stdin_getChar()},put_char(tty,val){if(val===null||val===10){out(UTF8ArrayToString(tty.output));tty.output=[]}else if(val!=0)tty.output.push(val)},fsync(tty){if(tty.output?.length>0){out(UTF8ArrayToString(tty.output));tty.output=[]}},ioctl_tcgets(tty){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(tty,optional_actions,data){return 0},ioctl_tiocgwinsz(tty){return[24,80]}},default_tty1_ops:{put_char(tty,val){if(val===null||val===10){err(UTF8ArrayToString(tty.output));tty.output=[]}else if(val!=0)tty.output.push(val)},fsync(tty){if(tty.output?.length>0){err(UTF8ArrayToString(tty.output));tty.output=[]}}}};var mmapAlloc=()=>{abort()};var MEMFS={ops_table:null,mount(mount){return MEMFS.createNode(null,"/",16895,0)},createNode(parent,name,mode,dev){if(FS.isBlkdev(mode)||FS.isFIFO(mode))throw new FS.ErrnoError(63);MEMFS.ops_table||={dir:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,lookup:MEMFS.node_ops.lookup,mknod:MEMFS.node_ops.mknod,rename:MEMFS.node_ops.rename,unlink:MEMFS.node_ops.unlink,rmdir:MEMFS.node_ops.rmdir,readdir:MEMFS.node_ops.readdir,symlink:MEMFS.node_ops.symlink},stream:{llseek:MEMFS.stream_ops.llseek}},file:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:{llseek:MEMFS.stream_ops.llseek,read:MEMFS.stream_ops.read,write:MEMFS.stream_ops.write,mmap:MEMFS.stream_ops.mmap,msync:MEMFS.stream_ops.msync}},link:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,readlink:MEMFS.node_ops.readlink},stream:{}},chrdev:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:FS.chrdev_stream_ops}};var node=FS.createNode(parent,name,mode,dev);if(FS.isDir(node.mode)){node.node_ops=MEMFS.ops_table.dir.node;node.stream_ops=MEMFS.ops_table.dir.stream;node.contents={}}else if(FS.isFile(node.mode)){node.node_ops=MEMFS.ops_table.file.node;node.stream_ops=MEMFS.ops_table.file.stream;node.usedBytes=0;node.contents=MEMFS.emptyFileContents??=new Uint8Array(0)}else if(FS.isLink(node.mode)){node.node_ops=MEMFS.ops_table.link.node;node.stream_ops=MEMFS.ops_table.link.stream}else if(FS.isChrdev(node.mode)){node.node_ops=MEMFS.ops_table.chrdev.node;node.stream_ops=MEMFS.ops_table.chrdev.stream}node.atime=node.mtime=node.ctime=Date.now();if(parent){parent.contents[name]=node;parent.atime=parent.mtime=parent.ctime=node.atime}return node},getFileDataAsTypedArray(node){return node.contents.subarray(0,node.usedBytes)},expandFileStorage(node,newCapacity){var prevCapacity=node.contents.length;if(prevCapacity>=newCapacity)return;newCapacity=Math.max(newCapacity,prevCapacity*(prevCapacity<1048576?2:1.125)>>>0);if(prevCapacity)newCapacity=Math.max(newCapacity,256);var oldContents=MEMFS.getFileDataAsTypedArray(node);node.contents=new Uint8Array(newCapacity);node.contents.set(oldContents)},resizeFileStorage(node,newSize){if(node.usedBytes==newSize)return;var oldContents=node.contents;node.contents=new Uint8Array(newSize);node.contents.set(oldContents.subarray(0,Math.min(newSize,node.usedBytes)));node.usedBytes=newSize},node_ops:{getattr(node){var attr={};attr.dev=FS.isChrdev(node.mode)?node.id:1;attr.ino=node.id;attr.mode=node.mode;attr.nlink=1;attr.uid=0;attr.gid=0;attr.rdev=node.rdev;if(FS.isDir(node.mode))attr.size=4096;else if(FS.isFile(node.mode))attr.size=node.usedBytes;else if(FS.isLink(node.mode))attr.size=node.link.length;else attr.size=0;attr.atime=new Date(node.atime);attr.mtime=new Date(node.mtime);attr.ctime=new Date(node.ctime);attr.blksize=4096;attr.blocks=Math.ceil(attr.size/attr.blksize);return attr},setattr(node,attr){for(const key of["mode","atime","mtime","ctime"])if(attr[key]!=null)node[key]=attr[key];if(attr.size!==void 0)MEMFS.resizeFileStorage(node,attr.size)},lookup(parent,name){if(!MEMFS.doesNotExistError){MEMFS.doesNotExistError=new FS.ErrnoError(44);MEMFS.doesNotExistError.stack="<generic error, no stack>"}throw MEMFS.doesNotExistError},mknod(parent,name,mode,dev){return MEMFS.createNode(parent,name,mode,dev)},rename(old_node,new_dir,new_name){var new_node;try{new_node=FS.lookupNode(new_dir,new_name)}catch(e){}if(new_node&&FS.isDir(old_node.mode))for(var i in new_node.contents)throw new FS.ErrnoError(55);delete old_node.parent.contents[old_node.name];new_dir.contents[new_name]=old_node;old_node.name=new_name;new_dir.ctime=new_dir.mtime=old_node.parent.ctime=old_node.parent.mtime=Date.now()},unlink(parent,name){delete parent.contents[name];parent.ctime=parent.mtime=Date.now()},rmdir(parent,name){var node=FS.lookupNode(parent,name);for(var i in node.contents)throw new FS.ErrnoError(55);delete parent.contents[name];parent.ctime=parent.mtime=Date.now()},readdir(node){return[".","..",...Object.keys(node.contents)]},symlink(parent,newname,oldpath){var node=MEMFS.createNode(parent,newname,41471,0);node.link=oldpath;return node},readlink(node){if(!FS.isLink(node.mode))throw new FS.ErrnoError(28);return node.link}},stream_ops:{read(stream,buffer,offset,length,position){var contents=stream.node.contents;if(position>=stream.node.usedBytes)return 0;var size=Math.min(stream.node.usedBytes-position,length);buffer.set(contents.subarray(position,position+size),offset);return size},write(stream,buffer,offset,length,position,canOwn){if(buffer.buffer===HEAP8.buffer)canOwn=false;if(!length)return 0;var node=stream.node;node.mtime=node.ctime=Date.now();if(canOwn){node.contents=buffer.subarray(offset,offset+length);node.usedBytes=length}else if(!node.usedBytes&&!position){node.contents=buffer.slice(offset,offset+length);node.usedBytes=length}else{MEMFS.expandFileStorage(node,position+length);node.contents.set(buffer.subarray(offset,offset+length),position);node.usedBytes=Math.max(node.usedBytes,position+length)}return length},llseek(stream,offset,whence){var position=offset;if(whence===1)position+=stream.position;else if(whence===2)if(FS.isFile(stream.node.mode))position+=stream.node.usedBytes;if(position<0)throw new FS.ErrnoError(28);return position},mmap(stream,length,position,prot,flags){if(!FS.isFile(stream.node.mode))throw new FS.ErrnoError(43);var ptr;var allocated;var contents=stream.node.contents;if(!(flags&2)&&contents.buffer===HEAP8.buffer){allocated=false;ptr=contents.byteOffset}else{allocated=true;ptr=mmapAlloc();if(!ptr)throw new FS.ErrnoError(48);if(contents){if(position>0||position+length<contents.length)if(contents.subarray)contents=contents.subarray(position,position+length);else contents=Array.prototype.slice.call(contents,position,position+length);HEAP8.set(contents,ptr)}}return{ptr,allocated}},msync(stream,buffer,offset,length,mmapFlags){MEMFS.stream_ops.write(stream,buffer,0,length,offset,false);return 0}}};var FS_modeStringToFlags=str=>{if(typeof str!=="string")return str;var flags={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[str];if(typeof flags==="undefined")throw new Error(`Unknown file open mode: ${str}`);return flags};var FS_fileDataToTypedArray=data=>{if(typeof data==="string")data=intArrayFromString(data,true);if(!data.subarray)data=new Uint8Array(data);return data};var FS_getMode=(canRead,canWrite)=>{var mode=0;if(canRead)mode|=365;if(canWrite)mode|=146;return mode};var asyncLoad=async url=>{var arrayBuffer=await readAsync(url);return new Uint8Array(arrayBuffer)};var FS_createDataFile=(...args)=>FS.createDataFile(...args);var getUniqueRunDependency=id=>id;var dependenciesPromise=null;var resolveRunDependencies=async()=>dependenciesPromise;var runDependencies=0;var dependenciesPromiseResolve=null;var removeRunDependency=()=>{runDependencies--;Module["monitorRunDependencies"]?.(runDependencies);if(!runDependencies)dependenciesPromiseResolve()};var addRunDependency=()=>{if(!runDependencies)dependenciesPromise=new Promise(resolve=>dependenciesPromiseResolve=resolve);runDependencies++;Module["monitorRunDependencies"]?.(runDependencies)};var preloadPlugins=[];var FS_handledByPreloadPlugin=async(byteArray,fullname)=>{if(typeof Browser!=="undefined")Browser.init();for(var plugin of preloadPlugins)if(plugin["canHandle"](fullname))return plugin["handle"](byteArray,fullname);return byteArray};var FS_preloadFile=async(parent,name,url,canRead,canWrite,dontCreateFile,canOwn,preFinish)=>{var fullname=name?PATH_FS.resolve(PATH.join2(parent,name)):parent;getUniqueRunDependency(`cp ${fullname}`);addRunDependency();try{var byteArray=url;if(typeof url==="string")byteArray=await asyncLoad(url);byteArray=await FS_handledByPreloadPlugin(byteArray,fullname);preFinish?.();if(!dontCreateFile)FS_createDataFile(parent,name,byteArray,canRead,canWrite,canOwn)}finally{removeRunDependency()}};var FS={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:[],currentPath:"/",initialized:false,ignorePermissions:true,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(errno){this.errno=errno}},FSStream:class{shared={};get object(){return this.node}set object(val){this.node=val}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(val){this.shared.flags=val}get position(){return this.shared.position}set position(val){this.shared.position=val}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(parent,name,mode,rdev){if(!parent)parent=this;this.parent=parent;this.mount=parent.mount;this.id=FS.nextInode++;this.name=name;this.mode=mode;this.rdev=rdev;this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(val){val?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(val){val?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return FS.isDir(this.mode)}get isDevice(){return FS.isChrdev(this.mode)}addListener(cb,exclusive=false){var entry={cb,exclusive};var listeners=this.listeners??=new Set;listeners.add(entry);return{listeners,entry}}notifyListeners(flags){if(!this.listeners)return;var excl;for(var entry of this.listeners)if(entry.exclusive)(excl||=[]).push(entry);else entry.cb(flags);if(excl){var i=(this.exclTurn||0)%excl.length;this.exclTurn=i+1;excl[i].cb(flags)}}},lookupPath(path,opts={}){if(!path)throw new FS.ErrnoError(44);opts.follow_mount??=true;if(!PATH.isAbs(path))path=FS.cwd()+"/"+path;linkloop:for(var nlinks=0;nlinks<40;nlinks++){var parts=path.split("/").filter(p=>!!p);var current=FS.root;var current_path="/";for(var i=0;i<parts.length;i++){var islast=i===parts.length-1;if(islast&&opts.parent)break;if(parts[i]===".")continue;if(parts[i]===".."){current_path=PATH.dirname(current_path);if(FS.isRoot(current)){path=current_path+"/"+parts.slice(i+1).join("/");nlinks--;continue linkloop}else current=current.parent;continue}current_path=PATH.join2(current_path,parts[i]);try{current=FS.lookupNode(current,parts[i])}catch(e){if(e?.errno===44&&islast&&opts.noent_okay)return{path:current_path};throw e}if(FS.isMountpoint(current)&&(!islast||opts.follow_mount))current=current.mounted.root;if(FS.isLink(current.mode)&&(!islast||opts.follow)){if(!current.node_ops.readlink)throw new FS.ErrnoError(52);var link=current.node_ops.readlink(current);if(!PATH.isAbs(link))link=PATH.dirname(current_path)+"/"+link;path=link+"/"+parts.slice(i+1).join("/");continue linkloop}}return{path:current_path,node:current}}throw new FS.ErrnoError(32)},getPath(node){var path;while(true){if(FS.isRoot(node)){var mount=node.mount.mountpoint;if(!path)return mount;return mount[mount.length-1]!=="/"?`${mount}/${path}`:mount+path}path=path?`${node.name}/${path}`:node.name;node=node.parent}},hashName(parentid,name){var hash=0;for(var i=0;i<name.length;i++)hash=(hash<<5)-hash+name.charCodeAt(i)|0;return(parentid+hash>>>0)%FS.nameTable.length},hashAddNode(node){var hash=FS.hashName(node.parent.id,node.name);node.name_next=FS.nameTable[hash];FS.nameTable[hash]=node},hashRemoveNode(node){var hash=FS.hashName(node.parent.id,node.name);if(FS.nameTable[hash]===node)FS.nameTable[hash]=node.name_next;else{var current=FS.nameTable[hash];while(current){if(current.name_next===node){current.name_next=node.name_next;break}current=current.name_next}}},lookupNode(parent,name){var errCode=FS.mayLookup(parent);if(errCode)throw new FS.ErrnoError(errCode);var hash=FS.hashName(parent.id,name);for(var node=FS.nameTable[hash];node;node=node.name_next){var nodeName=node.name;if(node.parent.id===parent.id&&nodeName===name)return node}return FS.lookup(parent,name)},createNode(parent,name,mode,rdev){var node=new FS.FSNode(parent,name,mode,rdev);FS.hashAddNode(node);return node},destroyNode(node){FS.hashRemoveNode(node)},isRoot(node){return node===node.parent},isMountpoint(node){return!!node.mounted},isFile(mode){return(mode&61440)===32768},isDir(mode){return(mode&61440)===16384},isLink(mode){return(mode&61440)===40960},isChrdev(mode){return(mode&61440)===8192},isBlkdev(mode){return(mode&61440)===24576},isFIFO(mode){return(mode&61440)===4096},isSocket(mode){return(mode&49152)===49152},flagsToPermissionString(flag){var perms=["r","w","rw"][flag&3];if(flag&512)perms+="w";return perms},nodePermissions(node,perms){if(FS.ignorePermissions)return 0;if(perms.includes("r")&&!(node.mode&292))return 2;if(perms.includes("w")&&!(node.mode&146))return 2;if(perms.includes("x")&&!(node.mode&73))return 2;return 0},mayLookup(dir){if(!FS.isDir(dir.mode))return 54;var errCode=FS.nodePermissions(dir,"x");if(errCode)return errCode;if(!dir.node_ops.lookup)return 2;return 0},mayCreate(dir,name){if(!FS.isDir(dir.mode))return 54;try{FS.lookupNode(dir,name);return 20}catch(e){}return FS.nodePermissions(dir,"wx")},mayDelete(dir,name,isdir){var node;try{node=FS.lookupNode(dir,name)}catch(e){return e.errno}var errCode=FS.nodePermissions(dir,"wx");if(errCode)return errCode;if(isdir){if(!FS.isDir(node.mode))return 54;if(FS.isRoot(node)||FS.getPath(node)===FS.cwd())return 10}else if(FS.isDir(node.mode))return 31;return 0},mayOpen(node,flags){if(!node)return 44;if(FS.isLink(node.mode))return 32;var mode=FS.flagsToPermissionString(flags);if(FS.isDir(node.mode))if(mode!=="r"||flags&576)return 31;return FS.nodePermissions(node,mode)},checkOpExists(op,err){if(!op)throw new FS.ErrnoError(err);return op},MAX_OPEN_FDS:4096,nextfd(){for(var fd=0;fd<=FS.MAX_OPEN_FDS;fd++)if(!FS.streams[fd])return fd;throw new FS.ErrnoError(33)},getStreamChecked(fd){var stream=FS.getStream(fd);if(!stream)throw new FS.ErrnoError(8);return stream},getStream:fd=>FS.streams[fd],createStream(stream,fd=-1){stream=Object.assign(new FS.FSStream,stream);if(fd==-1)fd=FS.nextfd();stream.fd=fd;FS.streams[fd]=stream;return stream},closeStream(fd){FS.streams[fd]=null},dupStream(origStream,fd=-1){var stream=FS.createStream(origStream,fd);stream.stream_ops?.dup?.(stream);return stream},doSetAttr(stream,node,attr){var setattr=stream?.stream_ops.setattr;var arg=setattr?stream:node;setattr??=node.node_ops.setattr;FS.checkOpExists(setattr,63);try{setattr(arg,attr)}catch(e){if(e instanceof RangeError)throw new FS.ErrnoError(22);throw e}},chrdev_stream_ops:{open(stream){var device=FS.getDevice(stream.node.rdev);stream.stream_ops=device.stream_ops;stream.stream_ops.open?.(stream)},llseek(){throw new FS.ErrnoError(70)}},major:dev=>dev>>8,minor:dev=>dev&255,makedev:(ma,mi)=>ma<<8|mi,registerDevice(dev,ops){FS.devices[dev]={stream_ops:ops}},getDevice:dev=>FS.devices[dev],getMounts(mount){var mounts=[];var check=[mount];while(check.length){var m=check.pop();mounts.push(m);check.push(...m.mounts)}return mounts},syncfs(populate,callback){if(typeof populate==="function"){callback=populate;populate=false}FS.syncFSRequests++;if(FS.syncFSRequests>1)err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var mounts=FS.getMounts(FS.root.mount);var completed=0;function doCallback(errCode){FS.syncFSRequests--;return callback(errCode)}function done(errCode){if(errCode){if(!done.errored){done.errored=true;return doCallback(errCode)}return}if(++completed>=mounts.length)doCallback(null)}for(var mount of mounts)if(mount.type.syncfs)mount.type.syncfs(mount,populate,done);else done(null)},mount(type,opts,mountpoint){var root=mountpoint==="/";var pseudo=!mountpoint;var node;if(root&&FS.root)throw new FS.ErrnoError(10);else if(!root&&!pseudo){var lookup=FS.lookupPath(mountpoint,{follow_mount:false});mountpoint=lookup.path;node=lookup.node;if(FS.isMountpoint(node))throw new FS.ErrnoError(10);if(!FS.isDir(node.mode))throw new FS.ErrnoError(54)}var mount={type,opts,mountpoint,mounts:[]};var mountRoot=type.mount(mount);mountRoot.mount=mount;mount.root=mountRoot;if(root)FS.root=mountRoot;else if(node){node.mounted=mount;if(node.mount)node.mount.mounts.push(mount)}return mountRoot},unmount(mountpoint){var lookup=FS.lookupPath(mountpoint,{follow_mount:false});if(!FS.isMountpoint(lookup.node))throw new FS.ErrnoError(28);var node=lookup.node;var mount=node.mounted;var mounts=FS.getMounts(mount);for(var[hash,current]of Object.entries(FS.nameTable))while(current){var next=current.name_next;if(mounts.includes(current.mount))FS.destroyNode(current);current=next}node.mounted=null;var idx=node.mount.mounts.indexOf(mount);node.mount.mounts.splice(idx,1)},lookup(parent,name){return parent.node_ops.lookup(parent,name)},mknod(path,mode,dev){var lookup=FS.lookupPath(path,{parent:true});var parent=lookup.node;var name=PATH.basename(path);if(!name)throw new FS.ErrnoError(28);if(name==="."||name==="..")throw new FS.ErrnoError(20);var errCode=FS.mayCreate(parent,name);if(errCode)throw new FS.ErrnoError(errCode);if(!parent.node_ops.mknod)throw new FS.ErrnoError(63);return parent.node_ops.mknod(parent,name,mode,dev)},statfs(path){return FS.statfsNode(FS.lookupPath(path,{follow:true}).node)},statfsStream(stream){return FS.statfsNode(stream.node)},statfsNode(node){var rtn={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:FS.nextInode,ffree:FS.nextInode-1,fsid:42,flags:2,namelen:255};if(node.node_ops.statfs)Object.assign(rtn,node.node_ops.statfs(node.mount.opts.root));return rtn},create(path,mode=438){mode&=4095;mode|=32768;return FS.mknod(path,mode,0)},mkdir(path,mode=511){mode&=1023;mode|=16384;return FS.mknod(path,mode,0)},mkdirTree(path,mode=511){var dirs=path.split("/");var d="";for(var dir of dirs){if(!dir)continue;if(d||PATH.isAbs(path))d+="/";d+=dir;try{FS.mkdir(d,mode)}catch(e){if(e.errno!=20)throw e}}},mkdev(path,mode,dev){if(typeof dev==="undefined"){dev=mode;mode=438}mode|=8192;return FS.mknod(path,mode,dev)},symlink(oldpath,newpath){if(!PATH_FS.resolve(oldpath))throw new FS.ErrnoError(44);var lookup=FS.lookupPath(newpath,{parent:true});var parent=lookup.node;if(!parent)throw new FS.ErrnoError(44);var newname=PATH.basename(newpath);var errCode=FS.mayCreate(parent,newname);if(errCode)throw new FS.ErrnoError(errCode);if(!parent.node_ops.symlink)throw new FS.ErrnoError(63);return parent.node_ops.symlink(parent,newname,oldpath)},link(oldpath,newpath,flags){var lookup=FS.lookupPath(newpath,{parent:true});var parent=lookup.node;if(!parent)throw new FS.ErrnoError(44);var newname=PATH.basename(newpath);var errCode=FS.mayCreate(parent,newname);if(errCode)throw new FS.ErrnoError(errCode);if(!parent.node_ops.link)throw new FS.ErrnoError(34);return parent.node_ops.link(parent,newname,oldpath,flags)},rename(old_path,new_path){var old_dirname=PATH.dirname(old_path);var new_dirname=PATH.dirname(new_path);var old_name=PATH.basename(old_path);var new_name=PATH.basename(new_path);var lookup,old_dir,new_dir;lookup=FS.lookupPath(old_path,{parent:true});old_dir=lookup.node;lookup=FS.lookupPath(new_path,{parent:true});new_dir=lookup.node;if(!old_dir||!new_dir)throw new FS.ErrnoError(44);if(old_dir.mount!==new_dir.mount)throw new FS.ErrnoError(75);var old_node=FS.lookupNode(old_dir,old_name);var relative=PATH_FS.relative(old_path,new_dirname);if(relative.charAt(0)!==".")throw new FS.ErrnoError(28);relative=PATH_FS.relative(new_path,old_dirname);if(relative.charAt(0)!==".")throw new FS.ErrnoError(55);var new_node;try{new_node=FS.lookupNode(new_dir,new_name)}catch(e){}if(old_node===new_node)return;var isdir=FS.isDir(old_node.mode);var errCode=FS.mayDelete(old_dir,old_name,isdir);if(errCode)throw new FS.ErrnoError(errCode);errCode=new_node?FS.mayDelete(new_dir,new_name,isdir):FS.mayCreate(new_dir,new_name);if(errCode)throw new FS.ErrnoError(errCode);if(!old_dir.node_ops.rename)throw new FS.ErrnoError(63);if(FS.isMountpoint(old_node)||new_node&&FS.isMountpoint(new_node))throw new FS.ErrnoError(10);if(new_dir!==old_dir){errCode=FS.nodePermissions(old_dir,"w");if(errCode)throw new FS.ErrnoError(errCode)}FS.hashRemoveNode(old_node);try{old_dir.node_ops.rename(old_node,new_dir,new_name);if(new_node)FS.hashRemoveNode(new_node);old_node.parent=new_dir}catch(e){throw e}finally{FS.hashAddNode(old_node)}},rmdir(path){var lookup=FS.lookupPath(path,{parent:true});var parent=lookup.node;var name=PATH.basename(path);var node=FS.lookupNode(parent,name);var errCode=FS.mayDelete(parent,name,true);if(errCode)throw new FS.ErrnoError(errCode);if(!parent.node_ops.rmdir)throw new FS.ErrnoError(63);if(FS.isMountpoint(node))throw new FS.ErrnoError(10);parent.node_ops.rmdir(parent,name);FS.destroyNode(node)},readdir(path){var lookup=FS.lookupPath(path,{follow:true});var node=lookup.node;var readdir=FS.checkOpExists(node.node_ops.readdir,54);return readdir(node)},unlink(path){var lookup=FS.lookupPath(path,{parent:true});var parent=lookup.node;if(!parent)throw new FS.ErrnoError(44);var name=PATH.basename(path);var node=FS.lookupNode(parent,name);var errCode=FS.mayDelete(parent,name,false);if(errCode)throw new FS.ErrnoError(errCode);if(!parent.node_ops.unlink)throw new FS.ErrnoError(63);if(FS.isMountpoint(node))throw new FS.ErrnoError(10);parent.node_ops.unlink(parent,name);FS.destroyNode(node)},readlink(path){var lookup=FS.lookupPath(path);var link=lookup.node;if(!link)throw new FS.ErrnoError(44);if(!link.node_ops.readlink)throw new FS.ErrnoError(28);return link.node_ops.readlink(link)},stat(path,dontFollow=false){var lookup=FS.lookupPath(path,{follow:!dontFollow});var node=lookup.node;var getattr=FS.checkOpExists(node.node_ops.getattr,63);return getattr(node)},fstat(fd){var stream=FS.getStreamChecked(fd);var node=stream.node;var getattr=stream.stream_ops.getattr;var arg=getattr?stream:node;getattr??=node.node_ops.getattr;FS.checkOpExists(getattr,63);return getattr(arg)},lstat(path){return FS.stat(path,true)},doChmod(stream,node,mode,dontFollow=false){FS.doSetAttr(stream,node,{mode:mode&4095|node.mode&-4096,ctime:Date.now(),dontFollow})},chmod(path,mode,dontFollow=false){var node;if(typeof path==="string"){var lookup=FS.lookupPath(path,{follow:!dontFollow});node=lookup.node}else node=path;FS.doChmod(null,node,mode,dontFollow)},lchmod(path,mode){FS.chmod(path,mode,true)},fchmod(fd,mode){var stream=FS.getStreamChecked(fd);FS.doChmod(stream,stream.node,mode,false)},doChown(stream,node,dontFollow=false){FS.doSetAttr(stream,node,{timestamp:Date.now(),dontFollow})},chown(path,uid,gid,dontFollow=false){var node;if(typeof path==="string"){var lookup=FS.lookupPath(path,{follow:!dontFollow});node=lookup.node}else node=path;FS.doChown(null,node,dontFollow)},lchown(path,uid,gid){FS.chown(path,uid,gid,true)},fchown(fd,uid,gid){var stream=FS.getStreamChecked(fd);FS.doChown(stream,stream.node,false)},doTruncate(stream,node,len){if(FS.isDir(node.mode))throw new FS.ErrnoError(31);if(!FS.isFile(node.mode))throw new FS.ErrnoError(28);var errCode=FS.nodePermissions(node,"w");if(errCode)throw new FS.ErrnoError(errCode);FS.doSetAttr(stream,node,{size:len,timestamp:Date.now()})},truncate(path,len){if(len<0)throw new FS.ErrnoError(28);var node;if(typeof path==="string"){var lookup=FS.lookupPath(path,{follow:true});node=lookup.node}else node=path;FS.doTruncate(null,node,len)},ftruncate(fd,len){var stream=FS.getStreamChecked(fd);if(len<0||(stream.flags&2097155)===0)throw new FS.ErrnoError(28);FS.doTruncate(stream,stream.node,len)},utime(path,atime,mtime,dontFollow=false){var lookup=FS.lookupPath(path,{follow:!dontFollow});FS.doSetAttr(null,lookup.node,{atime,mtime,dontFollow})},open(path,flags,mode=438){if(path==="")throw new FS.ErrnoError(44);flags=FS_modeStringToFlags(flags);if(flags&64)mode=mode&4095|32768;else mode=0;var node;var isDirPath;if(typeof path==="object")node=path;else{isDirPath=path.endsWith("/");var lookup=FS.lookupPath(path,{follow:!(flags&131072),noent_okay:true});node=lookup.node;path=lookup.path}var created=false;if(flags&64)if(node){if(flags&128)throw new FS.ErrnoError(20)}else if(isDirPath)throw new FS.ErrnoError(31);else{node=FS.mknod(path,mode|511,0);created=true}if(!node)throw new FS.ErrnoError(44);if(FS.isChrdev(node.mode))flags&=-513;if(flags&65536&&!FS.isDir(node.mode))throw new FS.ErrnoError(54);if(!created){var errCode=FS.mayOpen(node,flags);if(errCode)throw new FS.ErrnoError(errCode)}if(flags&512&&!created)FS.truncate(node,0);flags&=-131713;var stream=FS.createStream({node,path:FS.getPath(node),flags,seekable:true,position:0,stream_ops:node.stream_ops,ungotten:[],error:false});if(stream.stream_ops.open)stream.stream_ops.open(stream);if(created)FS.chmod(node,mode&511);return stream},close(stream){if(FS.isClosed(stream))throw new FS.ErrnoError(8);if(stream.getdents)stream.getdents=null;stream.node?.notifyListeners(32);try{if(stream.stream_ops.close)stream.stream_ops.close(stream)}catch(e){throw e}finally{FS.closeStream(stream.fd)}stream.fd=null},isClosed(stream){return stream.fd===null},llseek(stream,offset,whence){if(FS.isClosed(stream))throw new FS.ErrnoError(8);if(!stream.seekable||!stream.stream_ops.llseek)throw new FS.ErrnoError(70);if(whence!=0&&whence!=1&&whence!=2)throw new FS.ErrnoError(28);stream.position=stream.stream_ops.llseek(stream,offset,whence);stream.ungotten=[];return stream.position},read(stream,buffer,offset,length,position){if(length<0||position<0)throw new FS.ErrnoError(28);if(FS.isClosed(stream))throw new FS.ErrnoError(8);if((stream.flags&2097155)===1)throw new FS.ErrnoError(8);if(FS.isDir(stream.node.mode))throw new FS.ErrnoError(31);if(!stream.stream_ops.read)throw new FS.ErrnoError(28);var seeking=typeof position!=="undefined";if(!seeking)position=stream.position;else if(!stream.seekable)throw new FS.ErrnoError(70);var bytesRead=stream.stream_ops.read(stream,buffer,offset,length,position);if(!seeking)stream.position+=bytesRead;return bytesRead},write(stream,buffer,offset,length,position,canOwn){if(length<0||position<0)throw new FS.ErrnoError(28);if(FS.isClosed(stream))throw new FS.ErrnoError(8);if((stream.flags&2097155)===0)throw new FS.ErrnoError(8);if(FS.isDir(stream.node.mode))throw new FS.ErrnoError(31);if(!stream.stream_ops.write)throw new FS.ErrnoError(28);if(stream.seekable&&stream.flags&1024)FS.llseek(stream,0,2);var seeking=typeof position!=="undefined";if(!seeking)position=stream.position;else if(!stream.seekable)throw new FS.ErrnoError(70);var bytesWritten=stream.stream_ops.write(stream,buffer,offset,length,position,canOwn);if(!seeking)stream.position+=bytesWritten;return bytesWritten},mmap(stream,length,position,prot,flags){if(prot&2&&!(flags&2)&&(stream.flags&2097155)!==2)throw new FS.ErrnoError(2);if((stream.flags&2097155)===1)throw new FS.ErrnoError(2);if(!stream.stream_ops.mmap)throw new FS.ErrnoError(43);if(!length)throw new FS.ErrnoError(28);return stream.stream_ops.mmap(stream,length,position,prot,flags)},msync(stream,buffer,offset,length,mmapFlags){if(!stream.stream_ops.msync)return 0;return stream.stream_ops.msync(stream,buffer,offset,length,mmapFlags)},ioctl(stream,cmd,arg){if(!stream.stream_ops.ioctl)throw new FS.ErrnoError(59);return stream.stream_ops.ioctl(stream,cmd,arg)},readFile(path,opts={}){opts.flags??=0;opts.encoding??="binary";if(opts.encoding!=="utf8"&&opts.encoding!=="binary")abort(`Invalid encoding type "${opts.encoding}"`);var stream=FS.open(path,opts.flags);var stat=FS.stat(path);var length=stat.size;var buf=new Uint8Array(length);FS.read(stream,buf,0,length,0);if(opts.encoding==="utf8")buf=UTF8ArrayToString(buf);FS.close(stream);return buf},writeFile(path,data,opts={}){opts.flags??=577;var stream=FS.open(path,opts.flags,opts.mode);data=FS_fileDataToTypedArray(data);FS.write(stream,data,0,data.byteLength,void 0,opts.canOwn);FS.close(stream)},cwd:()=>FS.currentPath,chdir(path){var lookup=FS.lookupPath(path,{follow:true});if(lookup.node===null)throw new FS.ErrnoError(44);if(!FS.isDir(lookup.node.mode))throw new FS.ErrnoError(54);var errCode=FS.nodePermissions(lookup.node,"x");if(errCode)throw new FS.ErrnoError(errCode);FS.currentPath=lookup.path},createDefaultDirectories(){FS.mkdir("/tmp");FS.mkdir("/home");FS.mkdir("/home/web_user")},createDefaultDevices(){FS.mkdir("/dev");FS.registerDevice(FS.makedev(1,3),{read:()=>0,write:(stream,buffer,offset,length)=>length,llseek:()=>0});FS.mkdev("/dev/null",FS.makedev(1,3));TTY.register(FS.makedev(5,0),TTY.default_tty_ops);TTY.register(FS.makedev(6,0),TTY.default_tty1_ops);FS.mkdev("/dev/tty",FS.makedev(5,0));FS.mkdev("/dev/tty1",FS.makedev(6,0));var randomBuffer=new Uint8Array(1024),randomLeft=0;var randomByte=()=>{if(!randomLeft){randomFill(randomBuffer);randomLeft=randomBuffer.byteLength}return randomBuffer[--randomLeft]};FS.createDevice("/dev","random",randomByte);FS.createDevice("/dev","urandom",randomByte);FS.mkdir("/dev/shm");FS.mkdir("/dev/shm/tmp")},createSpecialDirectories(){FS.mkdir("/proc");var proc_self=FS.mkdir("/proc/self");FS.mkdir("/proc/self/fd");FS.mount({mount(){var node=FS.createNode(proc_self,"fd",16895,73);node.stream_ops={llseek:MEMFS.stream_ops.llseek};node.node_ops={lookup(parent,name){var fd=+name;var stream=FS.getStreamChecked(fd);var ret={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>stream.path},id:fd+1};ret.parent=ret;return ret},readdir(){return Array.from(FS.streams.entries()).filter(([k,v])=>v).map(([k,v])=>k.toString())}};return node}},{},"/proc/self/fd")},createStandardStreams(input,output,error){if(input)FS.createDevice("/dev","stdin",input);else FS.symlink("/dev/tty","/dev/stdin");if(output)FS.createDevice("/dev","stdout",null,output);else FS.symlink("/dev/tty","/dev/stdout");if(error)FS.createDevice("/dev","stderr",null,error);else FS.symlink("/dev/tty1","/dev/stderr");FS.open("/dev/stdin",0);FS.open("/dev/stdout",1);FS.open("/dev/stderr",1)},staticInit(){FS.nameTable.length=4096;FS.mount(MEMFS,{},"/");FS.createDefaultDirectories();FS.createDefaultDevices();FS.createSpecialDirectories()},init(input,output,error){FS.initialized=true;input??=Module["stdin"];output??=Module["stdout"];error??=Module["stderr"];FS.createStandardStreams(input,output,error)},quit(){FS.initialized=false;for(var stream of FS.streams)if(stream)FS.close(stream)},analyzePath(path,dontResolveLastLink=false){try{var lookup=FS.lookupPath(path,{follow:!dontResolveLastLink});path=lookup.path}catch(e){}var ret={isRoot:false,exists:false,error:0,name:null,path:null,object:null,parentExists:false,parentPath:null,parentObject:null};try{lookup=FS.lookupPath(path,{parent:true});ret.parentExists=true;ret.parentPath=lookup.path;ret.parentObject=lookup.node;ret.name=PATH.basename(path);lookup=FS.lookupPath(path,{follow:!dontResolveLastLink});ret.exists=true;ret.path=lookup.path;ret.object=lookup.node;ret.name=lookup.node.name;ret.isRoot=lookup.path==="/"}catch(e){ret.error=e.errno}return ret},createPath(parent,path,canRead,canWrite){parent=typeof parent==="string"?parent:FS.getPath(parent);var parts=path.split("/").reverse();while(parts.length){var part=parts.pop();if(!part)continue;var current=PATH.join2(parent,part);try{FS.mkdir(current)}catch(e){if(e.errno!=20)throw e}parent=current}return current},createFile(parent,name,properties,canRead,canWrite){var path=PATH.join2(typeof parent==="string"?parent:FS.getPath(parent),name);var mode=FS_getMode(canRead,canWrite);return FS.create(path,mode)},createDataFile(parent,name,data,canRead,canWrite,canOwn){var path=name;if(parent){parent=typeof parent==="string"?parent:FS.getPath(parent);path=name?PATH.join2(parent,name):parent}var mode=FS_getMode(canRead,canWrite);var node=FS.create(path,mode);if(data){data=FS_fileDataToTypedArray(data);FS.chmod(node,mode|146);var stream=FS.open(node,577);FS.write(stream,data,0,data.length,0,canOwn);FS.close(stream);FS.chmod(node,mode)}},createDevice(parent,name,input,output){var path=PATH.join2(typeof parent==="string"?parent:FS.getPath(parent),name);var mode=FS_getMode(!!input,!!output);FS.createDevice.major??=64;var dev=FS.makedev(FS.createDevice.major++,0);FS.registerDevice(dev,{open(stream){stream.seekable=false},close(stream){if(output?.buffer?.length)output(10)},read(stream,buffer,offset,length,pos){var bytesRead=0;for(var i=0;i<length;i++){var result;try{result=input()}catch(e){throw new FS.ErrnoError(29)}if(result===void 0&&!bytesRead)throw new FS.ErrnoError(6);if(result===null||result===void 0)break;bytesRead++;buffer[offset+i]=result}if(bytesRead)stream.node.atime=Date.now();return bytesRead},write(stream,buffer,offset,length,pos){for(var i=0;i<length;i++)try{output(buffer[offset+i])}catch(e){throw new FS.ErrnoError(29)}if(length)stream.node.mtime=stream.node.ctime=Date.now();return i}});return FS.mkdev(path,mode,dev)},forceLoadFile(obj){if(obj.isDevice||obj.isFolder||obj.link||obj.contents)return true;if(globalThis.XMLHttpRequest)abort("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{obj.contents=readBinary(obj.url)}catch(e){throw new FS.ErrnoError(29)}},createLazyFile(parent,name,url,canRead,canWrite){class LazyUint8Array{lengthKnown=false;chunks=[];get(idx){if(idx>this.length-1||idx<0)return;var chunkOffset=idx%this.chunkSize;var chunkNum=idx/this.chunkSize|0;return this.getter(chunkNum)[chunkOffset]}setDataGetter(getter){this.getter=getter}cacheLength(){var xhr=new XMLHttpRequest;xhr.open("HEAD",url,false);xhr.send(null);if(!(xhr.status>=200&&xhr.status<300||xhr.status===304))abort(`Couldn't load ${url}. Status: ${xhr.status}`);var datalength=Number(xhr.getResponseHeader("Content-length"));var header;var hasByteServing=(header=xhr.getResponseHeader("Accept-Ranges"))&&header==="bytes";var usesGzip=(header=xhr.getResponseHeader("Content-Encoding"))&&header==="gzip";var chunkSize=1048576;if(!hasByteServing)chunkSize=datalength;var doXHR=(from,to)=>{if(from>to)abort(`invalid range (${from}, ${to}) or no bytes requested!`);if(to>datalength-1)abort(`only ${datalength} bytes available! programmer error!`);var xhr=new XMLHttpRequest;xhr.open("GET",url,false);if(datalength!==chunkSize)xhr.setRequestHeader("Range",`bytes=${from}-${to}`);xhr.responseType="arraybuffer";if(xhr.overrideMimeType)xhr.overrideMimeType("text/plain; charset=x-user-defined");xhr.send(null);if(!(xhr.status>=200&&xhr.status<300||xhr.status===304))abort(`Couldn't load ${url}. Status: ${xhr.status}`);if(xhr.response!==void 0)return new Uint8Array(xhr.response||[]);return intArrayFromString(xhr.responseText??"",true)};var lazyArray=this;lazyArray.setDataGetter(chunkNum=>{var start=chunkNum*chunkSize;var end=(chunkNum+1)*chunkSize-1;end=Math.min(end,datalength-1);if(typeof lazyArray.chunks[chunkNum]==="undefined")lazyArray.chunks[chunkNum]=doXHR(start,end);if(typeof lazyArray.chunks[chunkNum]==="undefined")abort("doXHR failed!");return lazyArray.chunks[chunkNum]});if(usesGzip||!datalength){chunkSize=datalength=1;datalength=this.getter(0).length;chunkSize=datalength;out("LazyFiles on gzip forces download of the whole file when length is accessed")}this._length=datalength;this._chunkSize=chunkSize;this.lengthKnown=true}get length(){if(!this.lengthKnown)this.cacheLength();return this._length}get chunkSize(){if(!this.lengthKnown)this.cacheLength();return this._chunkSize}}if(globalThis.XMLHttpRequest){if(!ENVIRONMENT_IS_WORKER)abort("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var lazyArray=new LazyUint8Array;var properties={isDevice:false,contents:lazyArray}}else properties={isDevice:false,url};var node=FS.createFile(parent,name,properties,canRead,canWrite);if(properties.contents)node.contents=properties.contents;else if(properties.url){node.contents=null;node.url=properties.url}Object.defineProperties(node,{usedBytes:{get:function(){return this.contents.length}}});var stream_ops={};for(const[key,fn]of Object.entries(node.stream_ops))stream_ops[key]=(...args)=>{FS.forceLoadFile(node);return fn(...args)};function writeChunks(stream,buffer,offset,length,position){var contents=stream.node.contents;if(position>=contents.length)return 0;var size=Math.min(contents.length-position,length);if(contents.slice)for(var i=0;i<size;i++)buffer[offset+i]=contents[position+i];else for(i=0;i<size;i++)buffer[offset+i]=contents.get(position+i);return size}stream_ops.read=(stream,buffer,offset,length,position)=>{FS.forceLoadFile(node);return writeChunks(stream,buffer,offset,length,position)};stream_ops.mmap=(stream,length,position)=>{FS.forceLoadFile(node);var ptr=mmapAlloc();if(!ptr)throw new FS.ErrnoError(48);writeChunks(stream,HEAP8,ptr,length,position);return{ptr,allocated:true}};node.stream_ops=stream_ops;return node}};var HEAPU8;var UTF8ToString=(ptr,maxBytesToRead,ignoreNul)=>ptr?UTF8ArrayToString(HEAPU8,ptr,maxBytesToRead,ignoreNul):"";var HEAP32;var HEAPU32;var HEAP64;var SYSCALLS={currentUmask:18,calculateAt(dirfd,path,allowEmpty=false){if(PATH.isAbs(path))return path;var dir;if(dirfd===-100)dir=FS.cwd();else{var dirstream=SYSCALLS.getStreamFromFD(dirfd);dir=dirstream.path}if(path.length==0){if(!allowEmpty)throw new FS.ErrnoError(44);return dir}return dir+"/"+path},writeStat(buf,stat){HEAPU32[buf>>2]=stat.dev;HEAPU32[buf+4>>2]=stat.mode;HEAPU32[buf+8>>2]=stat.nlink;HEAPU32[buf+12>>2]=stat.uid;HEAPU32[buf+16>>2]=stat.gid;HEAPU32[buf+20>>2]=stat.rdev;HEAP64[buf+24>>3]=BigInt(stat.size);HEAP32[buf+32>>2]=4096;HEAP32[buf+36>>2]=stat.blocks;var atime=stat.atime.getTime();var mtime=stat.mtime.getTime();var ctime=stat.ctime.getTime();HEAP64[buf+40>>3]=BigInt(Math.floor(atime/1e3));HEAPU32[buf+48>>2]=atime%1e3*1e3*1e3;HEAP64[buf+56>>3]=BigInt(Math.floor(mtime/1e3));HEAPU32[buf+64>>2]=mtime%1e3*1e3*1e3;HEAP64[buf+72>>3]=BigInt(Math.floor(ctime/1e3));HEAPU32[buf+80>>2]=ctime%1e3*1e3*1e3;HEAP64[buf+88>>3]=BigInt(stat.ino);return 0},writeStatFs(buf,stats){HEAPU32[buf+4>>2]=stats.bsize;HEAPU32[buf+60>>2]=stats.bsize;HEAP64[buf+8>>3]=BigInt(stats.blocks);HEAP64[buf+16>>3]=BigInt(stats.bfree);HEAP64[buf+24>>3]=BigInt(stats.bavail);HEAP64[buf+32>>3]=BigInt(stats.files);HEAP64[buf+40>>3]=BigInt(stats.ffree);HEAPU32[buf+48>>2]=stats.fsid;HEAPU32[buf+64>>2]=stats.flags;HEAPU32[buf+56>>2]=stats.namelen},doMsync(addr,stream,len,flags,offset){if(!FS.isFile(stream.node.mode))throw new FS.ErrnoError(43);if(flags&2)return 0;var buffer=HEAPU8.subarray(addr,addr+len);FS.msync(stream,buffer,offset,len,flags)},getStreamFromFD(fd){var stream=FS.getStreamChecked(fd);return stream},varargs:void 0,getStr(ptr){var ret=UTF8ToString(ptr);return ret}};var syscallGetVarargI=()=>{var ret=HEAP32[+SYSCALLS.varargs>>2];SYSCALLS.varargs+=4;return ret};var syscallGetVarargP=syscallGetVarargI;var HEAP16;var stringToUTF8=(str,outPtr,maxBytesToWrite)=>stringToUTF8Array(str,HEAPU8,outPtr,maxBytesToWrite);var pollOne=(fd,events)=>{var stream=FS.getStream(fd);if(!stream)return 32;var flags=stream.stream_ops?.poll?.(stream)??5;return flags&(56|events)};var doPollSync=(fds,nfds)=>{var count=0;for(var i=0,pollfd=fds;i<nfds;i++,pollfd+=8){var revents=pollOne(HEAP32[pollfd>>2],HEAP16[pollfd+4>>1]);if(revents)count++;HEAP16[pollfd+6>>1]=revents}return count};var doPollAsync=(fds,nfds,timeout)=>new Promise(resolve=>{var regs=[];var timer;var done=false;function derive(){var count=0;for(var i=0,pollfd=fds;i<nfds;i++,pollfd+=8){var revents=pollOne(HEAP32[pollfd>>2],HEAP16[pollfd+4>>1]);if(revents)count++;HEAP16[pollfd+6>>1]=revents}return count}function finish(count){if(done)return;done=true;for(var r of regs)r.listeners.delete(r.entry);if(timer)clearTimeout(timer);resolve(count)}var count=derive();if(count||!timeout)finish(count);else{function recheck(){if(done)return;var c=derive();if(c)finish(c)}for(var i=0,pollfd=fds;i<nfds;i++,pollfd+=8){var stream=FS.getStream(HEAP32[pollfd>>2]);if(stream)regs.push(stream.node.addListener(recheck))}if(timeout>0)timer=setTimeout(()=>finish(0),timeout)}});(function(fds,nfds,timeout){return Asyncify.handleAsync(()=>{try{const isAsyncContext=true;if(isAsyncContext)return doPollAsync(fds,nfds,timeout);var count=doPollSync(fds,nfds);return count}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}})}).isAsync=true;var getHeapMax=()=>2147483648;var alignMemory=(size,alignment)=>Math.ceil(size/alignment)*alignment;var growMemory=size=>{var oldHeapSize=wasmMemory.buffer.byteLength;var pages=(size-oldHeapSize+65535)/65536|0;try{wasmMemory.grow(pages);updateMemoryViews();return 1}catch(e){}};var doReadv=(stream,iov,iovcnt,offset)=>{var ret=0;for(var i=0;i<iovcnt;i++){var ptr=HEAPU32[iov>>2];var len=HEAPU32[iov+4>>2];iov+=8;try{var curr=FS.read(stream,HEAP8,ptr,len,offset)}catch(e){if(ret>0&&e instanceof FS.ErrnoError&&(e.errno==6||e.errno==6))break;throw e}if(curr<0)return-1;ret+=curr;if(curr<len)break;if(typeof offset!=="undefined")offset+=curr}return ret};var bigintToI53Checked=num=>num<-9007199254740992||num>9007199254740992?NaN:Number(num);var _fd_sync=function(fd){return Asyncify.handleAsync(()=>{try{var stream=SYSCALLS.getStreamFromFD(fd);var rtn=stream.stream_ops?.fsync?.(stream);return new Promise(resolve=>{var mount=stream.node.mount;if(mount?.type.syncfs)mount.type.syncfs(mount,false,err=>resolve(err?29:0));else resolve(rtn)})}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return e.errno}})};_fd_sync.isAsync=true;var doWritev=(stream,iov,iovcnt,offset)=>{if(iovcnt==1)return FS.write(stream,HEAP8,HEAPU32[iov>>2],HEAPU32[iov+4>>2],offset);var total=0;for(var i=0,p=iov;i<iovcnt;i++,p+=8)total+=HEAPU32[p+4>>2];var view=new Uint8Array(total);var voff=0;for(i=0;i<iovcnt;i++,iov+=8){var ptr=HEAPU32[iov>>2];var len=HEAPU32[iov+4>>2];view.set(HEAPU8.subarray(ptr,ptr+len),voff);voff+=len}return FS.write(stream,view,0,total,offset)};var runAndAbortIfError=func=>{try{return func()}catch(e){abort(e)}};var handleException=e=>{if(e instanceof ExitStatus||e=="unwind")return EXITSTATUS;quit_(1,e)};var runtimeKeepaliveCounter=0;var keepRuntimeAlive=()=>noExitRuntime||runtimeKeepaliveCounter>0;var _proc_exit=code=>{EXITSTATUS=code;if(!keepRuntimeAlive()){Module["onExit"]?.(code);ABORT=true}quit_(code,new ExitStatus(code))};var _exit=status=>{EXITSTATUS=status;_proc_exit(status)};var maybeExit=()=>{if(!keepRuntimeAlive())try{_exit(EXITSTATUS)}catch(e){handleException(e)}};var callUserCallback=(func,...args)=>{if(ABORT)return;try{return func(...args)}catch(e){handleException(e)}finally{maybeExit()}};var runtimeKeepalivePush=()=>{runtimeKeepaliveCounter+=1};var runtimeKeepalivePop=()=>{runtimeKeepaliveCounter-=1};var Asyncify={instrumentWasmImports(imports){var importPattern=/^(mp_js_delay_ms|mp_js_yield|omnipython_http_get|omnipython_sleep_ms|invoke_.*|__asyncjs__.*)$/;for(let[x,original]of Object.entries(imports))if(typeof original==="function"){original.isAsync||importPattern.test(x)}},instrumentFunction(original){var wrapper=(...args)=>{Asyncify.exportCallStack.push(original);try{return original(...args)}finally{if(!ABORT){Asyncify.exportCallStack.pop();Asyncify.maybeStopUnwind()}}};Asyncify.funcWrappers.set(original,wrapper);return wrapper},instrumentWasmExports(exports){var ret={};for(let[x,original]of Object.entries(exports))if(typeof original==="function"){var wrapper=Asyncify.instrumentFunction(original);ret[x]=wrapper}else ret[x]=original;return ret},State:{Normal:0,Unwinding:1,Rewinding:2,Disabled:3},state:0,StackSize:131072,currData:null,handleSleepReturnValue:0,exportCallStack:[],callstackFuncToId:new Map,callStackIdToFunc:new Map,funcWrappers:new Map,callStackId:0,asyncPromiseHandlers:null,sleepCallbacks:[],getCallStackId(func){if(!Asyncify.callstackFuncToId.has(func)){var id=Asyncify.callStackId++;Asyncify.callstackFuncToId.set(func,id);Asyncify.callStackIdToFunc.set(id,func)}return Asyncify.callstackFuncToId.get(func)},maybeStopUnwind(){if(Asyncify.currData&&Asyncify.state===Asyncify.State.Unwinding&&!Asyncify.exportCallStack.length){Asyncify.state=Asyncify.State.Normal;runAndAbortIfError(_asyncify_stop_unwind);if(typeof Fibers!=="undefined")Fibers.trampoline()}},whenDone(){return new Promise((resolve,reject)=>{Asyncify.asyncPromiseHandlers={resolve,reject}})},allocateData(){var ptr=_malloc(12+Asyncify.StackSize);Asyncify.setDataHeader(ptr,ptr+12,Asyncify.StackSize);Asyncify.setDataRewindFunc(ptr);return ptr},setDataHeader(ptr,stack,stackSize){HEAPU32[ptr>>2]=stack;HEAPU32[ptr+4>>2]=stack+stackSize},setDataRewindFunc(ptr){var bottomOfCallStack=Asyncify.exportCallStack[0];var rewindId=Asyncify.getCallStackId(bottomOfCallStack);HEAP32[ptr+8>>2]=rewindId},getDataRewindFunc(ptr){var id=HEAP32[ptr+8>>2];var func=Asyncify.callStackIdToFunc.get(id);return func},doRewind(ptr){var original=Asyncify.getDataRewindFunc(ptr);var func=Asyncify.funcWrappers.get(original);return callUserCallback(func)},handleSleep(startAsync){if(ABORT)return;if(Asyncify.state===Asyncify.State.Normal){var reachedCallback=false;var reachedAfterCallback=false;startAsync((handleSleepReturnValue=0)=>{if(ABORT)return;Asyncify.handleSleepReturnValue=handleSleepReturnValue;reachedCallback=true;if(!reachedAfterCallback)return;Asyncify.state=Asyncify.State.Rewinding;runAndAbortIfError(()=>_asyncify_start_rewind(Asyncify.currData));if(typeof MainLoop!=="undefined"&&MainLoop.func)MainLoop.resume();var asyncWasmReturnValue,isError=false;try{asyncWasmReturnValue=Asyncify.doRewind(Asyncify.currData)}catch(err){asyncWasmReturnValue=err;isError=true}var handled=false;if(!Asyncify.currData){var asyncPromiseHandlers=Asyncify.asyncPromiseHandlers;if(asyncPromiseHandlers){Asyncify.asyncPromiseHandlers=null;(isError?asyncPromiseHandlers.reject:asyncPromiseHandlers.resolve)(asyncWasmReturnValue);handled=true}}if(isError&&!handled)throw asyncWasmReturnValue});reachedAfterCallback=true;if(!reachedCallback){Asyncify.state=Asyncify.State.Unwinding;Asyncify.currData=Asyncify.allocateData();if(typeof MainLoop!=="undefined"&&MainLoop.func)MainLoop.pause();runAndAbortIfError(()=>_asyncify_start_unwind(Asyncify.currData))}}else if(Asyncify.state===Asyncify.State.Rewinding){Asyncify.state=Asyncify.State.Normal;runAndAbortIfError(_asyncify_stop_rewind);_free(Asyncify.currData);Asyncify.currData=null;for(var cb of Asyncify.sleepCallbacks)callUserCallback(cb)}else abort(`invalid state: ${Asyncify.state}`);return Asyncify.handleSleepReturnValue},handleAsync:startAsync=>Asyncify.handleSleep(async wakeUp=>{wakeUp(await startAsync())})};var mp_js_yield_channel={port:null};var mp_js_schedule_yield=cb=>{if(typeof setImmediate==="function"){const handle=setImmediate(cb);return()=>clearImmediate(handle)}if(typeof MessageChannel!=="undefined"){if(!mp_js_yield_channel.port)mp_js_yield_channel.port=new MessageChannel;const ch=mp_js_yield_channel.port;let active=true;ch.port1.onmessage=()=>{ch.port1.onmessage=null;if(active)cb()};ch.port2.postMessage(0);return()=>{active=false;ch.port1.onmessage=null}}const handle=setTimeout(cb,0);return()=>clearTimeout(handle)};var mp_js_suspend=arm=>Asyncify.handleSleep(wakeUp=>{let settled=false;let cancel=null;let interruptQueued=false;const finish=interrupted=>{if(settled)return;settled=true;if(cancel){cancel();cancel=null}Module.jspiInterrupt=null;wakeUp(interrupted||(interruptQueued?1:0))};Module.jspiInterrupt={resolve:()=>{if(settled||interruptQueued)return;interruptQueued=true;if(cancel){cancel();cancel=null}mp_js_schedule_yield(()=>finish(1))}};cancel=arm(()=>finish(0))});var _mp_js_delay_ms=ms=>mp_js_suspend(done=>{const handle=setTimeout(done,Math.max(0,ms));return()=>clearTimeout(handle)});var omnipython_state={displays:new Map,animation:0,timers:new Map,firedTimers:[],flushingTimers:false,timerFirings:[],timerDeliveries:[],audioContext:null,audioEnabled:false,audioUnlock:null,microphoneEnabled:false,microphoneWanted:false,audioEnd:0,audioSources:new Set,audioQueuedBytes:0,inputFrames:[],mediaStream:null,mediaNode:null,processor:null,route:{out:"",in:"",camera:""},routeErrors:{out:null,in:null},camera:null};var omnipython_encode_sample=(view,p,value,bits,signed,bigEndian)=>{const little=!bigEndian,clamped=Math.max(-1,Math.min(1,value));if(bits===8)signed?view.setInt8(p,Math.round(clamped*127)):view.setUint8(p,Math.round((clamped+1)*127.5));else if(bits===16)signed?view.setInt16(p,Math.round(clamped*32767),little):view.setUint16(p,Math.round((clamped+1)*32767.5),little);else signed?view.setInt32(p,Math.round(clamped*2147483647),little):view.setUint32(p,Math.round((clamped+1)*2147483647.5),little)};var omnipython_disarm_audio_unlock=()=>{const state=omnipython_state;if(!state.audioUnlock)return;for(const name of state.audioUnlock.names)document.removeEventListener(name,state.audioUnlock.handler,true);state.audioUnlock=null};var omnipython_route_out=async()=>{const state=omnipython_state;const context=state.audioContext;if(!context||!context.setSinkId||context.sinkId===state.route.out)return;try{await context.setSinkId(state.route.out)}catch(error){state.routeErrors.out="can't play on that speaker: "+(error&&error.message||error)}};var omnipython_open_microphone=async()=>{const state=omnipython_state;const id=state.route.in;const raw={echoCancellation:false,noiseSuppression:false,autoGainControl:false};const stream=await navigator.mediaDevices.getUserMedia({audio:id?{deviceId:{exact:id},...raw}:raw});if(state.mediaNode)try{state.mediaNode.disconnect()}catch(_){}if(state.mediaStream)for(const track of state.mediaStream.getTracks())track.stop();state.mediaStream=stream;state.mediaNode=state.audioContext.createMediaStreamSource(stream);if(state.processor)state.mediaNode.connect(state.processor)};var omnipython_make_recorder=async()=>{const state=omnipython_state;const context=state.audioContext;const take=(channels,rate)=>{state.inputFrames.push({channels,rate,offset:0});if(state.inputFrames.length>64)state.inputFrames.shift()};if(context.audioWorklet&&globalThis.AudioWorkletNode){const code="registerProcessor('omnipython-recorder', class extends AudioWorkletProcessor {\n                constructor() { super(); this.blocks = []; this.frames = 0; }\n                process(inputs) {\n                    const input = inputs[0];\n                    if (input && input.length) {\n                        this.blocks.push(input.map((channel) => channel.slice()));\n                        this.frames += input[0].length;\n                        if (this.frames >= 1024) {\n                            const channels = input.map((_, c) => {\n                                const out = new Float32Array(this.frames);\n                                let at = 0;\n                                for (const block of this.blocks) { out.set(block[c] || block[0], at); at += block[0].length; }\n                                return out;\n                            });\n                            this.port.postMessage(channels, channels.map((channel) => channel.buffer));\n                            this.blocks = [];\n                            this.frames = 0;\n                        }\n                    }\n                    return true;\n                }\n            });";const url=URL.createObjectURL(new Blob([code],{type:"application/javascript"}));try{await context.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}const node=new AudioWorkletNode(context,"omnipython-recorder",{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:"explicit"});node.port.onmessage=event=>take(event.data,context.sampleRate);node.connect(context.destination);return node}const node=context.createScriptProcessor(1024,2,2);node.onaudioprocess=event=>{const channels=[];for(let c=0;c<event.inputBuffer.numberOfChannels;c++)channels.push(new Float32Array(event.inputBuffer.getChannelData(c)));take(channels,event.inputBuffer.sampleRate)};node.connect(context.destination);return node};var omnipython_enable_audio=async(microphone=false)=>{const state=omnipython_state;const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AudioContext)throw new Error("Web Audio is unavailable");state.audioContext||=new AudioContext;await omnipython_route_out();await state.audioContext.resume();state.audioEnabled=state.audioContext.state==="running";if(microphone&&!state.microphoneEnabled){state.microphoneOpening||=(async()=>{await omnipython_open_microphone();if(!state.processor){state.processor=await omnipython_make_recorder();state.mediaNode.connect(state.processor)}state.microphoneEnabled=true})().finally(()=>{state.microphoneOpening=null});await state.microphoneOpening}return{audio:state.audioEnabled,microphone:state.microphoneEnabled}};var omnipython_arm_audio_unlock=()=>{const state=omnipython_state;if(state.audioUnlock||typeof document==="undefined")return;const names=["pointerdown","pointerup","keydown"];const done=()=>state.audioEnabled&&(state.microphoneEnabled||!state.microphoneWanted);const handler=()=>{if(done()){omnipython_disarm_audio_unlock();return}omnipython_enable_audio(state.microphoneWanted&&!state.microphoneEnabled).then(()=>{if(done())omnipython_disarm_audio_unlock()},()=>{state.microphoneWanted=false})};state.audioUnlock={names,handler};for(const name of names)document.addEventListener(name,handler,true)};var omnipython_release_canvas=canvas=>{for(const[name,handler,opts]of canvas.__omnipythonListeners||[])canvas.removeEventListener(name,handler,opts);canvas.__omnipythonListeners=null;canvas.__omnipythonInputInstalled=false};var omnipython_camera_start=async()=>{const cam=omnipython_state.camera;if(!cam)return;const token=++cam.token;const media=globalThis.navigator&&navigator.mediaDevices;if(!media||!media.getUserMedia||typeof document==="undefined"){cam.status=-3;return}const id=omnipython_state.route.camera;try{const stream=await media.getUserMedia({video:id?{deviceId:{exact:id}}:true,audio:false});if(token!==cam.token){for(const track of stream.getTracks())track.stop();return}if(cam.stream)for(const track of cam.stream.getTracks())track.stop();cam.stream=stream;const video=cam.video||=document.createElement("video");video.muted=true;video.playsInline=true;video.srcObject=stream;if(!video.videoWidth)await new Promise(resolve=>video.addEventListener("loadedmetadata",resolve,{once:true}));await video.play();if(token!==cam.token)return;cam.readTime=-1;cam.status=1}catch(error){if(token!==cam.token)return;const name=error&&error.name;cam.status=name==="NotAllowedError"||name==="SecurityError"?-1:name==="NotFoundError"||name==="OverconstrainedError"?-2:-4;console.error("OmniPython camera:",error)}};var omnipython_camera_stop=()=>{const cam=omnipython_state.camera;if(!cam)return;cam.token++;if(cam.stream)for(const track of cam.stream.getTracks())track.stop();if(cam.video)try{cam.video.pause();cam.video.srcObject=null}catch(_){}omnipython_state.camera=null};var omnipython_export_host=()=>{if(Module.omnipythonBridge)return;Module.omnipythonBridge={shutdown:()=>{const state=omnipython_state;if(state.animation){cancelAnimationFrame(state.animation);state.animation=0}for(const display of state.displays.values())if(display.canvas)omnipython_release_canvas(display.canvas);state.displays.clear();for(const timer of state.timers.values())timer.periodic?clearInterval(timer.handle):clearTimeout(timer.handle);state.timers.clear();state.firedTimers.length=0;for(const source of state.audioSources)try{source.stop()}catch(_){}state.audioSources.clear();omnipython_disarm_audio_unlock();state.audioQueuedBytes=0;state.inputFrames.length=0;if(state.processor)try{state.processor.disconnect()}catch(_){}if(state.mediaNode)try{state.mediaNode.disconnect()}catch(_){}if(state.mediaStream)for(const track of state.mediaStream.getTracks())track.stop();state.processor=null;state.mediaNode=null;state.mediaStream=null;state.microphoneEnabled=false;state.microphoneWanted=false;if(state.audioContext){try{state.audioContext.close()}catch(_){}state.audioContext=null}state.audioEnabled=false;omnipython_camera_stop()},enableAudio:(microphone=false)=>omnipython_enable_audio(microphone),route:(way,deviceId)=>{const state=omnipython_state;state.route[way]=deviceId||"";if(way==="out")return omnipython_route_out();if(way==="camera")return omnipython_camera_start();if(state.microphoneEnabled&&state.audioContext&&state.processor)return omnipython_open_microphone().catch(error=>{state.routeErrors.in="can't record from that microphone: "+(error&&error.message||error)});return Promise.resolve()},routeError:way=>{const error=omnipython_state.routeErrors[way];omnipython_state.routeErrors[way]=null;return error},permissions:()=>({audio:omnipython_state.audioEnabled,microphone:omnipython_state.microphoneEnabled}),stats:()=>({events:Array.from(omnipython_state.displays.values()).reduce((n,d)=>n+d.events.length,0),timers:omnipython_state.timers.size,frames:Array.from(omnipython_state.displays.values()).reduce((n,d)=>n+d.framesPainted,0),queuedAudioBytes:omnipython_state.audioQueuedBytes,queuedAudioMs:Math.max(0,1e3*(omnipython_state.audioEnd-(omnipython_state.audioContext?.currentTime||0))),timerFirings:omnipython_state.timerFirings.slice(),timerDeliveries:omnipython_state.timerDeliveries.slice()}),resetTimerFirings:()=>{omnipython_state.timerFirings.length=0;omnipython_state.timerDeliveries.length=0},injectMicrophone:(channels,rate=48e3)=>{omnipython_state.microphoneEnabled=true;omnipython_state.inputFrames.push({channels:channels.map(x=>Float32Array.from(x)),rate,offset:0})}}};var omnipython_want_microphone=()=>{const state=omnipython_state;if(state.microphoneEnabled||state.microphoneWanted)return;if(typeof navigator==="undefined"||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;state.microphoneWanted=true;if(state.audioEnabled)omnipython_enable_audio(true).catch(()=>{state.microphoneWanted=false});else omnipython_arm_audio_unlock()};var omnipython_decode_pcm=(bytes,frames,channels,bits,signed,bigEndian)=>{const result=Array.from({length:channels},()=>new Float32Array(frames));const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);const width=bits>>3,little=!bigEndian;for(let f=0;f<frames;f++)for(let c=0;c<channels;c++){const p=(f*channels+c)*width;let v;if(bits===8)v=signed?view.getInt8(p):view.getUint8(p)-128;else if(bits===16)v=signed?view.getInt16(p,little):view.getUint16(p,little)-32768;else v=signed?view.getInt32(p,little):view.getUint32(p,little)-2147483648;result[c][f]=v/(bits===8?128:bits===16?32768:2147483648)}return result};var omnipython_camera_draw=(w,h,flags,fresh)=>{const cam=omnipython_state.camera;if(!cam||cam.status!==1)return null;const video=cam.video;if(video.readyState<2)return null;if(fresh){if(video.currentTime===cam.readTime)return null;cam.readTime=video.currentTime}const canvas=cam.canvas||=document.createElement("canvas");if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;const context=cam.context||=canvas.getContext("2d",{willReadFrequently:true});context.setTransform(flags&2?-1:1,0,0,flags&1?-1:1,flags&2?w:0,flags&1?h:0);context.drawImage(video,0,0,w,h);context.setTransform(1,0,0,1,0,0);return{canvas,context}};var omnipython_get_display=canvasId=>{let display=omnipython_state.displays.get(canvasId);if(!display){display={framebuffer:null,canvas:null,context:null,image:null,framesPainted:0,eventRing:null,events:[]};omnipython_state.displays.set(canvasId,display)}return display};var omnipython_write_event=(ptr,event)=>{const ints=new Int32Array(HEAPU8.buffer,ptr,18);ints[0]={pointerdown:1,pointermove:2,pointerup:3,pointercancel:4,wheel:5,keydown:6,keyup:7,focus:8,blur:9}[event.type]||0;ints[1]=event.x||0;ints[2]=event.y||0;ints[3]=event.movementX||0;ints[4]=event.movementY||0;ints[5]=event.button||0;ints[6]=event.buttons||0;ints[7]=Math.round((event.pressure||0)*1e3);ints[8]=event.pointerId||0;ints[9]={mouse:0,touch:1,pen:2}[event.pointerType]||0;ints[10]=+!!event.primary;ints[11]=Math.round((event.deltaX||0)*1e3);ints[12]=Math.round((event.deltaY||0)*1e3);ints[13]=Math.round((event.deltaZ||0)*1e3);ints[14]=event.deltaMode||0;ints[15]=event.location||0;ints[16]=+!!event.altKey|+!!event.ctrlKey<<1|+!!event.metaKey<<2|+!!event.shiftKey<<3;ints[17]=+!!event.repeat;stringToUTF8(event.key||"",ptr+72,64);stringToUTF8(event.code||"",ptr+136,64);return ints[0]};var omnipython_push_event=(canvasId,event)=>{const display=omnipython_get_display(canvasId);const ring=display.eventRing;if(ring&&event.type!=="gamepad"){const base=ring.ptr,head=HEAPU32[base>>2],tail=HEAPU32[1+(base>>2)];if(event.type==="pointermove"&&head!==tail){const last=(head+ring.capacity-1)%ring.capacity;const lastPtr=base+8+last*ring.stride;if(HEAP32[lastPtr>>2]===2&&HEAP32[8+(lastPtr>>2)]===(event.pointerId||0)){omnipython_write_event(lastPtr,event);return}}const recordPtr=base+8+head*ring.stride;if(omnipython_write_event(recordPtr,event)){const next=(head+1)%ring.capacity;if(next===tail)HEAPU32[1+(base>>2)]=(tail+1)%ring.capacity;HEAPU32[base>>2]=next;return}}const queue=display.events;const coalesced=event.type==="pointermove"?candidate=>candidate.type==="pointermove"&&candidate.pointerId===event.pointerId:event.type==="gamepad"?candidate=>candidate.type==="gamepad"&&candidate.index===event.index:null;if(coalesced){const index=queue.findLastIndex(coalesced);if(index>=0){queue[index]=event;return}}if(queue.length>=256)queue.shift();queue.push(event)};var omnipython_relative_point=(canvas,event)=>{const rect=canvas.getBoundingClientRect();return{x:Math.round((event.clientX-rect.left)*canvas.width/rect.width),y:Math.round((event.clientY-rect.top)*canvas.height/rect.height)}};var omnipython_install_input=(canvas,canvasId)=>{if(canvas.__omnipythonInputInstalled)return;canvas.__omnipythonInputInstalled=true;canvas.tabIndex=canvas.tabIndex>=0?canvas.tabIndex:0;const modifiers=e=>({altKey:e.altKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey});const listeners=[];const on=(name,handler,opts)=>{canvas.addEventListener(name,handler,opts);listeners.push([name,handler,opts])};canvas.__omnipythonListeners=listeners;for(const name of["pointerdown","pointermove","pointerup","pointercancel"])on(name,e=>{const p=omnipython_relative_point(canvas,e);omnipython_push_event(canvasId,Object.assign({type:name,x:p.x,y:p.y,movementX:e.movementX||0,movementY:e.movementY||0,button:e.button,buttons:e.buttons,pressure:e.pressure,pointerId:e.pointerId,pointerType:e.pointerType,primary:e.isPrimary},modifiers(e)));if(name==="pointerdown"){canvas.focus();try{canvas.setPointerCapture(e.pointerId)}catch(_){}}e.preventDefault()});on("wheel",e=>{const p=omnipython_relative_point(canvas,e);omnipython_push_event(canvasId,Object.assign({type:"wheel",x:p.x,y:p.y,deltaX:e.deltaX,deltaY:e.deltaY,deltaZ:e.deltaZ,deltaMode:e.deltaMode},modifiers(e)));e.preventDefault()},{passive:false});for(const name of["keydown","keyup"])on(name,e=>{omnipython_push_event(canvasId,Object.assign({type:name,key:e.key,code:e.code,repeat:e.repeat,location:e.location},modifiers(e)));if(e.key==="Backspace"||e.key==="Escape"||e.key==="BrowserBack")e.preventDefault()});on("focus",()=>omnipython_push_event(canvasId,{type:"focus"}));on("blur",()=>omnipython_push_event(canvasId,{type:"blur"}));canvas.focus()};var omnipython_rgba=()=>{if(!omnipython_state.rgba){const table=omnipython_state.rgba=new Uint32Array(65536);const color=new Uint8ClampedArray(4);const word=new Uint32Array(color.buffer);for(let value=0;value<65536;value++){color[0]=255*(value>>11&31)/31;color[1]=255*(value>>5&63)/63;color[2]=255*(value&31)/31;color[3]=255;table[value]=word[0]}}return omnipython_state.rgba};var omnipython_paint=()=>{const state=omnipython_state;let active=false;for(const display of state.displays.values()){const fb=display.framebuffer;if(!fb||!display.context)continue;active=true;const count=fb.width*fb.height;const src=fb.ptr&1?new Uint16Array(HEAPU8.slice(fb.ptr,fb.ptr+count*2).buffer):new Uint16Array(HEAPU8.buffer,fb.ptr,count);const{shown,pixels}=display;const rgba=omnipython_rgba();let changed=!display.painted;for(let i=0;i<count;i++){const value=src[i];if(value!==shown[i]){shown[i]=value;pixels[i]=rgba[value];changed=true}}if(changed){display.context.putImageData(display.image,0,0);display.painted=true}display.framesPainted++}if(!active){state.animation=0;return}if(navigator.getGamepads)for(const pad of navigator.getGamepads())if(pad){for(const canvasId of state.displays.keys())omnipython_push_event(canvasId,{type:"gamepad",index:pad.index,connected:pad.connected,buttons:pad.buttons.map(b=>({pressed:b.pressed,touched:b.touched,value:b.value})),axes:Array.from(pad.axes)});break}state.animation=requestAnimationFrame(omnipython_paint)};var omnipython_drop_fired=id=>{const fired=omnipython_state.firedTimers;for(let i=fired.length-1;i>=0;i--)if(fired[i]===id)fired.splice(i,1)};var omnipython_dispatch_timer=id=>{Module.mpAsyncifyIdleInterruptChar=3;const clear=()=>{delete Module.mpAsyncifyIdleInterruptChar};let done;try{done=Module.ccall("omnipython_timer_dispatch","null",["number"],[id],{async:true})}finally{if(done&&Asyncify.currData)done.then(clear,clear);else clear()}const deliveries=omnipython_state.timerDeliveries;deliveries.push({id,at:performance.now()});if(deliveries.length>512)deliveries.shift()};var _omnipython_timer_flush_later=()=>{const state=omnipython_state;if(state.flushingTimers)return;state.flushingTimers=true;setTimeout(()=>{state.flushingTimers=false;if(!state.firedTimers.length||Asyncify.currData)return;omnipython_dispatch_timer(state.firedTimers.shift())},0)};var omnipython_feed_repl=async()=>{const state=omnipython_state;if(state.feedingRepl||!Module._mp_js_stdin_pending)return;state.feedingRepl=true;try{const pending=await mp_js_when_ready(()=>{if(!Module._mp_js_stdin_pending())return false;if(!Module._mp_js_repl_started())Module.ccall("mp_js_repl_init","null",[],[]);return true});if(!pending)return;const feedChar=async()=>{const c=Module._mp_js_stdin_rx_chr();if(c<0)return false;await Module.ccall("mp_js_repl_process_char_async","number",["number"],[c],{async:true});return true};while(await mp_js_when_ready(feedChar));}finally{state.feedingRepl=false}};var HEAPF32;var HEAPF64;function getValue(ptr,type="i8"){if(type.endsWith("*"))type="*";switch(type){case"i1":return HEAP8[ptr];case"i8":return HEAP8[ptr];case"i16":return HEAP16[ptr>>1];case"i32":return HEAP32[ptr>>2];case"i64":return HEAP64[ptr>>3];case"float":return HEAPF32[ptr>>2];case"double":return HEAPF64[ptr>>3];case"*":return HEAPU32[ptr>>2];default:abort(`invalid type for getValue: ${type}`)}}var getCFunc=ident=>{var func=Module["_"+ident];return func};var writeArrayToMemory=(array,buffer)=>{HEAP8.set(array,buffer)};var stackAlloc=sz=>__emscripten_stack_alloc(sz);var stringToUTF8OnStack=str=>{var size=lengthBytesUTF8(str)+1;var ret=stackAlloc(size);stringToUTF8(str,ret,size);return ret};var ccall=(ident,returnType,argTypes,args,opts)=>{var toC={string:str=>{var ret=0;if(str!==null&&str!==void 0&&str!==0)ret=stringToUTF8OnStack(str);return ret},array:arr=>{var ret=stackAlloc(arr.length);writeArrayToMemory(arr,ret);return ret}};function convertReturnValue(ret){if(returnType==="string")return UTF8ToString(ret);if(returnType==="boolean")return Boolean(ret);return ret}var func=getCFunc(ident);var cArgs=[];var stack=0;if(args)for(var i=0;i<args.length;i++){var converter=toC[argTypes[i]];if(converter){if(!stack)stack=stackSave();cArgs[i]=converter(args[i])}else cArgs[i]=args[i]}var previousAsync=Asyncify.currData;var ret=func(...cArgs);function onDone(ret){runtimeKeepalivePop();if(stack)stackRestore(stack);return convertReturnValue(ret)}var asyncMode=opts?.async;runtimeKeepalivePush();if(Asyncify.currData!=previousAsync)return Asyncify.whenDone().then(onDone);ret=onDone(ret);if(asyncMode)return Promise.resolve(ret);return ret};FS.createPreloadedFile=(parent,name,url,canRead,canWrite,onload,onerror,dontCreateFile,canOwn,preFinish)=>{FS_preloadFile(parent,name,url,canRead,canWrite,dontCreateFile,canOwn,preFinish).then(onload).catch(onerror)};FS.preloadFile=FS_preloadFile;FS.staticInit();Module.mpAsyncifySuspended=()=>!!Asyncify.currData;Module.mpAsyncifyInterruptChar=-1;if(globalThis.crypto===void 0)globalThis.crypto=require("crypto");var MP_JS_EPOCH=performance.now();if(Module["noExitRuntime"])noExitRuntime=Module["noExitRuntime"];if(Module["print"])out=Module["print"];if(Module["printErr"])err=Module["printErr"];if(Module["arguments"])Module["arguments"];if(Module["thisProgram"])Module["thisProgram"];var preInit=Module["preInit"];if(preInit){if(typeof preInit==="function")Module["preInit"]=preInit=[preInit];while(preInit.length>0)preInit.shift()()}Module["ccall"]=ccall;Module["cwrap"]=(ident,returnType,argTypes,opts)=>{var numericArgs=!argTypes||argTypes.every(type=>type==="number"||type==="boolean");var numericRet=returnType!=="string";if(numericRet&&numericArgs&&!opts)return getCFunc(ident);return(...args)=>ccall(ident,returnType,argTypes,args,opts)};Module["setValue"]=function(ptr,value,type="i8"){if(type.endsWith("*"))type="*";switch(type){case"i1":HEAP8[ptr]=value;break;case"i8":HEAP8[ptr]=value;break;case"i16":HEAP16[ptr>>1]=value;break;case"i32":HEAP32[ptr>>2]=value;break;case"i64":HEAP64[ptr>>3]=BigInt(value);break;case"float":HEAPF32[ptr>>2]=value;break;case"double":HEAPF64[ptr>>3]=value;break;case"*":HEAPU32[ptr>>2]=value;break;default:abort(`invalid type for setValue: ${type}`)}};Module["getValue"]=getValue;Module["PATH"]=PATH;Module["PATH_FS"]=PATH_FS;Module["UTF8ToString"]=UTF8ToString;Module["stringToUTF8"]=stringToUTF8;Module["lengthBytesUTF8"]=lengthBytesUTF8;Module["FS"]=FS;var _malloc,_free,_setThrew,__emscripten_stack_restore,__emscripten_stack_alloc,_emscripten_stack_get_current,dynCall_iiii,dynCall_vi,dynCall_iiiii,dynCall_iii,dynCall_ii,dynCall_v,dynCall_vii,dynCall_vif,dynCall_iiiiii,dynCall_viii,dynCall_viiii,dynCall_i,dynCall_viiiiiii,dynCall_viiiii,dynCall_viiiiii,dynCall_di,dynCall_iifi,dynCall_iiiiiif,_asyncify_start_unwind,_asyncify_stop_unwind,_asyncify_start_rewind,_asyncify_stop_rewind,wasmMemory;function assignWasmExports(wasmExports){_malloc=Module["_malloc"]=wasmExports["Sa"];_free=Module["_free"]=wasmExports["Ta"];Module["_omnipython_timer_dispatch"]=wasmExports["Ua"];Module["_mp_sched_keyboard_interrupt"]=wasmExports["Va"];Module["_mp_js_init"]=wasmExports["Wa"];Module["_mp_js_deinit"]=wasmExports["Xa"];Module["_mp_js_register_js_module"]=wasmExports["Ya"];Module["_mp_js_do_import"]=wasmExports["Za"];Module["_proxy_convert_mp_to_js_obj_cside"]=wasmExports["_a"];Module["_mp_js_do_exec"]=wasmExports["$a"];Module["_mp_js_do_exec_async"]=wasmExports["ab"];Module["_mp_js_repl_init"]=wasmExports["bb"];Module["_mp_js_repl_started"]=wasmExports["cb"];Module["_mp_js_stdin_pending"]=wasmExports["db"];Module["_mp_js_stdin_rx_chr"]=wasmExports["eb"];Module["_mp_js_repl_process_char"]=wasmExports["fb"];Module["_mp_js_repl_process_char_async"]=wasmExports["gb"];Module["_mp_hal_get_interrupt_char"]=wasmExports["hb"];Module["_proxy_c_init"]=wasmExports["ib"];Module["_proxy_c_free_obj"]=wasmExports["jb"];Module["_proxy_c_to_js_call"]=wasmExports["kb"];Module["_proxy_c_to_js_dir"]=wasmExports["lb"];Module["_proxy_c_to_js_has_attr"]=wasmExports["mb"];Module["_proxy_c_to_js_lookup_attr"]=wasmExports["nb"];Module["_proxy_c_to_js_store_attr"]=wasmExports["ob"];Module["_proxy_c_to_js_delete_attr"]=wasmExports["pb"];Module["_proxy_c_to_js_get_type_and_data"]=wasmExports["qb"];Module["_proxy_c_to_js_get_iter"]=wasmExports["rb"];Module["_proxy_c_to_js_iternext"]=wasmExports["sb"];Module["_proxy_c_to_js_resume"]=wasmExports["tb"];_setThrew=wasmExports["ub"];__emscripten_stack_restore=wasmExports["vb"];__emscripten_stack_alloc=wasmExports["wb"];_emscripten_stack_get_current=wasmExports["xb"];dynCall_iiii=dynCalls["iiii"]=wasmExports["yb"];dynCall_vi=dynCalls["vi"]=wasmExports["zb"];dynCall_iiiii=dynCalls["iiiii"]=wasmExports["Ab"];dynCall_iii=dynCalls["iii"]=wasmExports["Bb"];dynCall_ii=dynCalls["ii"]=wasmExports["Cb"];dynCall_v=dynCalls["v"]=wasmExports["Db"];dynCall_vii=dynCalls["vii"]=wasmExports["Eb"];dynCall_vif=dynCalls["vif"]=wasmExports["Fb"];dynCall_iiiiii=dynCalls["iiiiii"]=wasmExports["Gb"];dynCall_viii=dynCalls["viii"]=wasmExports["Hb"];dynCall_viiii=dynCalls["viiii"]=wasmExports["Ib"];dynCall_i=dynCalls["i"]=wasmExports["Jb"];dynCall_viiiiiii=dynCalls["viiiiiii"]=wasmExports["Kb"];dynCall_viiiii=dynCalls["viiiii"]=wasmExports["Lb"];dynCall_viiiiii=dynCalls["viiiiii"]=wasmExports["Mb"];dynCalls["viiif"]=wasmExports["Nb"];dynCalls["viff"]=wasmExports["Ob"];dynCalls["fi"]=wasmExports["Pb"];dynCalls["iiiiiii"]=wasmExports["Qb"];dynCalls["jji"]=wasmExports["Rb"];dynCalls["viiiffiii"]=wasmExports["Sb"];dynCalls["viiiiiiii"]=wasmExports["Tb"];dynCalls["viiiiiiiii"]=wasmExports["Ub"];dynCalls["iiiiiiii"]=wasmExports["Vb"];dynCalls["iiji"]=wasmExports["Wb"];dynCalls["iiiiiiiiiiiii"]=wasmExports["Xb"];dynCall_di=dynCalls["di"]=wasmExports["Yb"];dynCall_iifi=dynCalls["iifi"]=wasmExports["Zb"];dynCalls["vid"]=wasmExports["_b"];dynCalls["dd"]=wasmExports["$b"];dynCalls["viiiifii"]=wasmExports["ac"];dynCalls["viiff"]=wasmExports["bc"];dynCalls["fif"]=wasmExports["cc"];dynCall_iiiiiif=dynCalls["iiiiiif"]=wasmExports["dc"];dynCalls["viiifi"]=wasmExports["ec"];dynCalls["fiii"]=wasmExports["fc"];dynCalls["viiffiiii"]=wasmExports["gc"];dynCalls["viifffffffi"]=wasmExports["hc"];dynCalls["viifffffffffi"]=wasmExports["ic"];dynCalls["viiiffff"]=wasmExports["jc"];dynCalls["ddd"]=wasmExports["kc"];dynCalls["jiji"]=wasmExports["lc"];dynCalls["iidiiiii"]=wasmExports["mc"];_asyncify_start_unwind=wasmExports["nc"];_asyncify_stop_unwind=wasmExports["oc"];_asyncify_start_rewind=wasmExports["pc"];_asyncify_stop_rewind=wasmExports["qc"];wasmMemory=wasmExports["Pa"];wasmExports["Ra"]}var wasmImports={N:function(path){try{path=SYSCALLS.getStr(path);FS.chdir(path);return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},s:function(fd,cmd,varargs){SYSCALLS.varargs=varargs;try{var stream=SYSCALLS.getStreamFromFD(fd);switch(cmd){case 0:var arg=syscallGetVarargI();if(arg<0)return-28;while(FS.streams[arg])arg++;var newStream;newStream=FS.dupStream(stream,arg);return newStream.fd;case 1:case 2:return 0;case 3:return stream.flags;case 4:arg=syscallGetVarargI();stream.flags=stream.flags&-289793|arg&289792;return 0;case 12:arg=syscallGetVarargP();HEAP16[arg+0>>1]=2;return 0;case 13:case 14:return 0}return-28}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},K:function(buf,size){try{if(!size)return-28;var cwd=FS.cwd();var cwdLengthInBytes=lengthBytesUTF8(cwd)+1;if(size<cwdLengthInBytes)return-68;stringToUTF8(cwd,buf,size);return cwdLengthInBytes}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},G:function(fd,dirp,count){try{var stream=SYSCALLS.getStreamFromFD(fd);stream.getdents||=FS.readdir(stream.path);var pos=0;var off=FS.llseek(stream,0,1);var startIdx=Math.floor(off/280);var endIdx=Math.min(stream.getdents.length,startIdx+Math.floor(count/280));for(var idx=startIdx;idx<endIdx;idx++){var id;var type;var name=stream.getdents[idx];if(name==="."){id=stream.node.id;type=4}else if(name===".."){var lookup=FS.lookupPath(stream.path,{parent:true});id=lookup.node.id;type=4}else{var child;try{child=FS.lookupNode(stream.node,name)}catch(e){if(e?.errno===28)continue;throw e}id=child.id;type=FS.isChrdev(child.mode)?2:FS.isDir(child.mode)?4:FS.isLink(child.mode)?10:8}HEAP64[dirp+pos>>3]=BigInt(id);HEAP64[dirp+pos+8>>3]=BigInt((idx+1)*280);HEAP16[dirp+pos+16>>1]=280;HEAP8[dirp+pos+18]=type;stringToUTF8(name,dirp+pos+19,256);pos+=280}FS.llseek(stream,idx*280,0);return pos}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},M:function(fd,op,varargs){SYSCALLS.varargs=varargs;try{var stream=SYSCALLS.getStreamFromFD(fd);switch(op){case 21509:if(!stream.tty)return-59;return 0;case 21505:if(!stream.tty)return-59;if(stream.tty.ops.ioctl_tcgets){var termios=stream.tty.ops.ioctl_tcgets(stream);var argp=syscallGetVarargP();HEAP32[argp>>2]=termios.c_iflag||0;HEAP32[argp+4>>2]=termios.c_oflag||0;HEAP32[argp+8>>2]=termios.c_cflag||0;HEAP32[argp+12>>2]=termios.c_lflag||0;for(var i=0;i<32;i++)HEAP8[argp+i+17]=termios.c_cc[i]||0;return 0}return 0;case 21510:case 21511:case 21512:if(!stream.tty)return-59;return 0;case 21506:case 21507:case 21508:if(!stream.tty)return-59;if(stream.tty.ops.ioctl_tcsets){argp=syscallGetVarargP();var c_iflag=HEAP32[argp>>2];var c_oflag=HEAP32[argp+4>>2];var c_cflag=HEAP32[argp+8>>2];var c_lflag=HEAP32[argp+12>>2];var c_cc=[];for(i=0;i<32;i++)c_cc.push(HEAP8[argp+i+17]);return stream.tty.ops.ioctl_tcsets(stream.tty,op,{c_iflag,c_oflag,c_cflag,c_lflag,c_cc})}return 0;case 21519:if(!stream.tty)return-59;argp=syscallGetVarargP();HEAP32[argp>>2]=0;return 0;case 21520:if(!stream.tty)return-59;return-28;case 21537:case 21531:argp=syscallGetVarargP();return FS.ioctl(stream,op,argp);case 21523:if(!stream.tty)return-59;if(stream.tty.ops.ioctl_tiocgwinsz){var winsize=stream.tty.ops.ioctl_tiocgwinsz(stream.tty);argp=syscallGetVarargP();HEAP16[argp>>1]=winsize[0];HEAP16[argp+2>>1]=winsize[1]}return 0;case 21524:if(!stream.tty)return-59;return 0;case 21515:if(!stream.tty)return-59;return 0;default:return-28}}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},I:function(dirfd,path,mode){try{path=SYSCALLS.getStr(path);path=SYSCALLS.calculateAt(dirfd,path);mode&=~SYSCALLS.currentUmask;FS.mkdir(path,mode);return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},t:function(dirfd,path,flags,varargs){SYSCALLS.varargs=varargs;try{path=SYSCALLS.getStr(path);path=SYSCALLS.calculateAt(dirfd,path);var mode=varargs?syscallGetVarargI():0;if(flags&64)mode&=~SYSCALLS.currentUmask;return FS.open(path,flags,mode).fd}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},H:function(fds,nfds){try{return doPollSync(fds,nfds)}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},F:function(olddirfd,oldpath,newdirfd,newpath){try{oldpath=SYSCALLS.getStr(oldpath);newpath=SYSCALLS.getStr(newpath);oldpath=SYSCALLS.calculateAt(olddirfd,oldpath);newpath=SYSCALLS.calculateAt(newdirfd,newpath);FS.rename(oldpath,newpath);return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},E:function(path){try{path=SYSCALLS.getStr(path);FS.rmdir(path);return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},D:function(path,buf){try{path=SYSCALLS.getStr(path);return SYSCALLS.writeStat(buf,FS.stat(path))}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},C:function(path,size,buf){try{SYSCALLS.writeStatFs(buf,FS.statfs(SYSCALLS.getStr(path)));return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},B:function(dirfd,path,flags){try{path=SYSCALLS.getStr(path);path=SYSCALLS.calculateAt(dirfd,path);if(!flags)FS.unlink(path);else if(flags===512)FS.rmdir(path);else return-28;return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return-e.errno}},O:()=>abort(""),z:()=>{throw new EmscriptenSjLj},aa:function(f_ref,out){const f=proxy_js_ref[f_ref];const ret=f();proxy_convert_js_to_mp_obj_jsside(ret,out)},fa:function(f_ref,via_call,n_kw,key,value,out){const f=proxy_js_ref[f_ref];const a={};for(let i=0;i<n_kw;++i){const k=UTF8ToString(getValue(key+i*4,"i32"));const v=proxy_convert_mp_to_js_obj_jsside(value+i*3*4);a[k]=v}let ret;if(via_call)ret=f.call(a);else ret=f(a);proxy_convert_js_to_mp_obj_jsside(ret,out)},da:function(f_ref,via_call,a0,out){const a0_js=proxy_convert_mp_to_js_obj_jsside(a0);const f=proxy_js_ref[f_ref];let ret;if(via_call)ret=f.call(a0_js);else ret=f(a0_js);proxy_convert_js_to_mp_obj_jsside(ret,out)},ca:function(f_ref,via_call,a0,a1,out){const a0_js=proxy_convert_mp_to_js_obj_jsside(a0);const a1_js=proxy_convert_mp_to_js_obj_jsside(a1);const f=proxy_js_ref[f_ref];let ret;if(via_call)ret=f.call(a0_js,a1_js);else ret=f(a0_js,a1_js);proxy_convert_js_to_mp_obj_jsside(ret,out)},ba:function(f_ref,via_call,n_args,value,out){const f=proxy_js_ref[f_ref];const a=[];for(let i=0;i<n_args;++i){const v=proxy_convert_mp_to_js_obj_jsside(value+i*3*4);a.push(v)}let ret;if(via_call)ret=f.call(...a);else ret=f(...a);proxy_convert_js_to_mp_obj_jsside(ret,out)},ea:function(f_ref,via_call,n_args,args_value,n_kw,kw_key,kw_value,out){const f=proxy_js_ref[f_ref];const a=[];for(let i=0;i<n_args;++i){const v=proxy_convert_mp_to_js_obj_jsside(args_value+i*3*4);a.push(v)}const ks={};for(let i=0;i<n_kw;++i){const k=UTF8ToString(getValue(kw_key+i*4,"i32"));const v=proxy_convert_mp_to_js_obj_jsside(kw_value+i*3*4);ks[k]=v}let ret;if(via_call)ret=f.call(...a,ks);else ret=f(...a,ks);proxy_convert_js_to_mp_obj_jsside(ret,out)},R:function(out_set,out_promise){const out_set_js=proxy_convert_mp_to_js_obj_jsside(out_set);const promise=new Promise(out_set_js);proxy_convert_js_to_mp_obj_jsside(promise,out_promise)},A:requestedSize=>{var oldSize=HEAPU8.length;requestedSize>>>=0;var maxHeapSize=getHeapMax();if(requestedSize>maxHeapSize)return false;for(var cutDown=1;cutDown<=4;cutDown*=2){var overGrownHeapSize=oldSize*(1+.2/cutDown);overGrownHeapSize=Math.min(overGrownHeapSize,requestedSize+100663296);var newSize=Math.min(maxHeapSize,alignMemory(Math.max(requestedSize,overGrownHeapSize),65536));var replacement=growMemory(newSize);if(replacement)return true}return false},k:function(fd){try{var stream=SYSCALLS.getStreamFromFD(fd);FS.close(stream);return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return e.errno}},r:function(fd,iov,iovcnt,pnum){try{var stream=SYSCALLS.getStreamFromFD(fd);var num=doReadv(stream,iov,iovcnt);HEAPU32[pnum>>2]=num;return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return e.errno}},J:function(fd,offset,whence,newOffset){offset=bigintToI53Checked(offset);try{if(isNaN(offset))return 22;var stream=SYSCALLS.getStreamFromFD(fd);FS.llseek(stream,offset,whence);HEAP64[newOffset>>3]=BigInt(stream.position);if(stream.getdents&&!offset&&whence===0)stream.getdents=null;return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return e.errno}},L:_fd_sync,l:function(fd,iov,iovcnt,pnum){try{var stream=SYSCALLS.getStreamFromFD(fd);var num=doWritev(stream,iov,iovcnt);HEAPU32[pnum>>2]=num;return 0}catch(e){if(typeof FS==="undefined"||!(e.name==="ErrnoError"))throw e;return e.errno}},Z:function(jsref,str){const base=proxy_js_ref[jsref];const attr=UTF8ToString(str);if(attr in base)return true;else return false},La:function(index,a1){var sp=stackSave();try{return dynCall_di(index,a1)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},m:function(index){var sp=stackSave();try{return dynCall_i(index)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},c:function(index,a1){var sp=stackSave();try{return dynCall_ii(index,a1)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},Ka:function(index,a1,a2,a3){var sp=stackSave();try{return dynCall_iifi(index,a1,a2,a3)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},b:function(index,a1,a2){var sp=stackSave();try{return dynCall_iii(index,a1,a2)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},e:function(index,a1,a2,a3){var sp=stackSave();try{return dynCall_iiii(index,a1,a2,a3)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},h:function(index,a1,a2,a3,a4){var sp=stackSave();try{return dynCall_iiiii(index,a1,a2,a3,a4)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},Ma:function(index,a1,a2,a3,a4,a5){var sp=stackSave();try{return dynCall_iiiiii(index,a1,a2,a3,a4,a5)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},na:function(index,a1,a2,a3,a4,a5,a6){var sp=stackSave();try{return dynCall_iiiiiif(index,a1,a2,a3,a4,a5,a6)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},j:function(index){var sp=stackSave();try{dynCall_v(index)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},a:function(index,a1){var sp=stackSave();try{dynCall_vi(index,a1)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},Ja:function(index,a1,a2){var sp=stackSave();try{dynCall_vif(index,a1,a2)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},d:function(index,a1,a2){var sp=stackSave();try{dynCall_vii(index,a1,a2)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},f:function(index,a1,a2,a3){var sp=stackSave();try{dynCall_viii(index,a1,a2,a3)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},Na:function(index,a1,a2,a3,a4){var sp=stackSave();try{dynCall_viiii(index,a1,a2,a3,a4)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},Oa:function(index,a1,a2,a3,a4,a5){var sp=stackSave();try{dynCall_viiiii(index,a1,a2,a3,a4,a5)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},v:function(index,a1,a2,a3,a4,a5,a6){var sp=stackSave();try{dynCall_viiiiii(index,a1,a2,a3,a4,a5,a6)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},oa:function(index,a1,a2,a3,a4,a5,a6,a7){var sp=stackSave();try{dynCall_viiiiiii(index,a1,a2,a3,a4,a5,a6,a7)}catch(e){stackRestore(sp);if(!(e instanceof EmscriptenEH))throw e;_setThrew(1,0)}},U:function(c_ref){return proxy_js_check_existing(c_ref)},T:function(jsref,out_name,out_message){const error=proxy_js_ref[jsref];proxy_convert_js_to_mp_obj_jsside(error.name,out_name);proxy_convert_js_to_mp_obj_jsside(error.message,out_message)},Y:function(f_ref,out){const f=proxy_js_ref[f_ref];const ret=f[Symbol.iterator]();proxy_convert_js_to_mp_obj_jsside(ret,out)},ha:function(out){let used=0;for(const elem of proxy_js_ref)if(elem!==void 0)++used;Module.setValue(out,proxy_js_ref.length,"i32");Module.setValue(out+4,used,"i32")},V:function(f_ref,out){const f=proxy_js_ref[f_ref];const ret=f.next();if(ret.done)return false;else{proxy_convert_js_to_mp_obj_jsside(ret.value,out);return true}},W:function(f_ref,n_args,args,out){const f=proxy_js_ref[f_ref];const as=[];for(let i=0;i<n_args;++i)as.push(proxy_convert_mp_to_js_obj_jsside(args+i*3*4));const ret=Reflect.construct(f,as);proxy_convert_js_to_mp_obj_jsside(ret,out)},$:function(f_ref,index_ref,out){const target=proxy_js_ref[f_ref];const index=python_index_semantics(target,proxy_convert_mp_to_js_obj_jsside(index_ref));const ret=target[index];proxy_convert_js_to_mp_obj_jsside(ret,out)},_:function(f_ref,idx,value){const f=proxy_js_ref[f_ref];f[proxy_convert_mp_to_js_obj_jsside(idx)]=proxy_convert_mp_to_js_obj_jsside(value)},P:function(jsref,thenable,resolve,reject,out){const thenable_js=proxy_convert_mp_to_js_obj_jsside(thenable);const resolve_js=proxy_convert_mp_to_js_obj_jsside(resolve);const reject_js=proxy_convert_mp_to_js_obj_jsside(reject);const ret=proxy_js_ref[jsref].then(result=>thenable_js._resume(result,null,resolve_js,reject_js),reason=>thenable_js._resume(null,reason,resolve_js,reject_js));proxy_convert_js_to_mp_obj_jsside(ret,out)},Q:function(ret_value,reject){let ret_value_js;try{ret_value_js=proxy_convert_mp_to_js_obj_jsside(ret_value)}catch(error){ret_value_js=error}const reject_js=proxy_convert_mp_to_js_obj_jsside(reject);reject_js(ret_value_js)},S:function(ret_value,resolve){const ret_value_js=proxy_convert_mp_to_js_obj_jsside(ret_value);const resolve_js=proxy_convert_mp_to_js_obj_jsside(resolve);resolve_js(ret_value_js)},w:function(jsref,str,out){const base=proxy_js_ref[jsref];const attr=UTF8ToString(str);let value=base[attr];if(value!==void 0||attr in base){proxy_convert_js_to_mp_obj_jsside(value,out);if(typeof value==="function"&&!("_ref"in value))return 2;else return 1}else return 0},ga:_mp_js_delay_ms,la:()=>{if(ENVIRONMENT_IS_NODE){const mp_interrupt_char=Module.ccall("mp_hal_get_interrupt_char","number",[],[]);const fs=require("fs");const buf=Buffer.alloc(1);try{const n=fs.readSync(process.stdin.fd,buf,0,1);if(n>0)if(buf[0]===mp_interrupt_char)Module.ccall("mp_sched_keyboard_interrupt","null",[],[]);else process.stdout.write(String.fromCharCode(buf[0]))}catch(e){if(e.code==="EAGAIN");else throw e}}},o:()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0],ma:chr=>{Module.mpAsyncifyInterruptChar=chr;delete Module.mpAsyncifyIdleInterruptChar},i:()=>performance.now()-MP_JS_EPOCH|0,g:()=>1e3*(performance.now()-MP_JS_EPOCH)|0,n:()=>Date.now(),ka:()=>mp_js_suspend(done=>mp_js_schedule_yield(done)),ya:input=>{const s=omnipython_state;if(input)s.inputFrames.length=0;else{for(const x of s.audioSources)x.stop();s.audioSources.clear();s.audioQueuedBytes=0;s.audioEnd=s.audioContext?.currentTime||0}},xa:input=>input?omnipython_state.inputFrames.reduce((n,f)=>n+(f.channels[0].length-f.offset)*f.channels.length*4,0):omnipython_state.audioQueuedBytes,za:(ptr,len,rate,channels,bits,signed,bigEndian)=>{const state=omnipython_state;if(!state.microphoneEnabled)return state.microphoneWanted?0:-1;const width=bits>>3,capacity=Math.floor(len/(width*channels));let written=0;const view=new DataView(HEAPU8.buffer,ptr,len);while(written<capacity&&state.inputFrames.length){const frame=state.inputFrames[0];while(written<capacity&&frame.offset<frame.channels[0].length){const sourceIndex=Math.min(frame.channels[0].length-1,Math.floor(frame.offset));for(let c=0;c<channels;c++)omnipython_encode_sample(view,(written*channels+c)*width,frame.channels[Math.min(c,frame.channels.length-1)][sourceIndex],bits,signed,bigEndian);written++;frame.offset+=frame.rate/rate}if(frame.offset>=frame.channels[0].length)state.inputFrames.shift()}return written*channels*width},Ba:input=>{omnipython_export_host();if(input){omnipython_want_microphone();return+(omnipython_state.microphoneEnabled||omnipython_state.microphoneWanted)}if(!omnipython_state.audioEnabled)omnipython_arm_audio_unlock();return+omnipython_state.audioEnabled},Aa:(ptr,len,rate,channels,bits,signed,bigEndian)=>{const state=omnipython_state,ctx=state.audioContext;if(!state.audioEnabled||!ctx)return-1;const width=bits>>3,frames=Math.floor(len/(width*channels));const decoded=omnipython_decode_pcm(HEAPU8.subarray(ptr,ptr+frames*width*channels),frames,channels,bits,signed,bigEndian);const buffer=ctx.createBuffer(channels,frames,rate);for(let c=0;c<channels;c++)buffer.copyToChannel(decoded[c],c);const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);const start=Math.max(ctx.currentTime,state.audioEnd);state.audioEnd=start+frames/rate;const byteLength=frames*width*channels;state.audioQueuedBytes+=byteLength;state.audioSources.add(source);source.onended=()=>{if(state.audioSources.delete(source))state.audioQueuedBytes=Math.max(0,state.audioQueuedBytes-byteLength)};source.start(start);return byteLength},pa:()=>omnipython_camera_stop(),qa:(quality,flags,lenPtr)=>{HEAPU32[lenPtr>>2]=0;const cam=omnipython_state.camera;if(!cam||cam.status!==1)return 0;const drawn=omnipython_camera_draw(cam.video.videoWidth,cam.video.videoHeight,flags,false);if(!drawn)return 0;const text=atob(drawn.canvas.toDataURL("image/jpeg",Math.max(1,Math.min(100,quality))/100).split(",")[1]);const ptr=_malloc(text.length||1);for(let i=0;i<text.length;i++)HEAPU8[ptr+i]=text.charCodeAt(i);HEAPU32[lenPtr>>2]=text.length;return ptr},ua:()=>{omnipython_export_host();omnipython_camera_stop();omnipython_state.camera={token:0,status:0,stream:null,video:null,canvas:null,context:null,readTime:-1};omnipython_camera_start()},ra:(ptr,len,picW,picH,x,y,w,h,flags)=>{const cam=omnipython_state.camera;if(!cam||cam.status!==1)return-1;const drawn=omnipython_camera_draw(w,h,flags,true);if(!drawn)return 0;const rgba=drawn.context.getImageData(0,0,w,h).data;const swap=flags&4;for(let row=0;row<h;row++){let out=ptr+((y+row)*picW+x)*2,i=row*w*4;for(let col=0;col<w;col++,i+=4,out+=2){const value=rgba[i]>>3<<11|rgba[i+1]>>2<<5|rgba[i+2]>>3;HEAPU8[out+(swap?1:0)]=value&255;HEAPU8[out+(swap?0:1)]=value>>8}}return 1},sa:()=>{const cam=omnipython_state.camera;if(!cam||cam.status!==1)return 0;return(cam.video.videoWidth&65535)<<16|cam.video.videoHeight&65535},ta:()=>omnipython_state.camera?omnipython_state.camera.status:-4,Ga:(ptr,len,width,height,canvasPtr)=>{if(typeof document==="undefined")return 0;const canvasId=UTF8ToString(canvasPtr);const canvas=document.getElementById(canvasId);if(!canvas)return 0;canvas.width=width;canvas.height=height;const context=canvas.getContext("2d",{alpha:false});const display=omnipython_get_display(canvasId);display.framebuffer={ptr,len,width,height};display.canvas=canvas;display.context=context;display.image=context.createImageData(width,height);display.shown=new Uint16Array(width*height);display.pixels=new Uint32Array(display.image.data.buffer);display.pixels.fill(omnipython_rgba()[0]);display.painted=false;display.framesPainted=0;omnipython_install_input(canvas,canvasId);omnipython_export_host();if(!omnipython_state.animation)omnipython_state.animation=requestAnimationFrame(omnipython_paint);return 1},Fa:canvasPtr=>{omnipython_state.displays.delete(UTF8ToString(canvasPtr))},Ea:canvasPtr=>{const display=omnipython_get_display(UTF8ToString(canvasPtr));display.events.length=0;const ring=display.eventRing;if(ring){HEAPU32[ring.ptr>>2]=0;HEAPU32[1+(ring.ptr>>2)]=0}},p:(canvasPtr,lenPtr)=>{const display=omnipython_get_display(UTF8ToString(canvasPtr));if(!display.events.length)return 0;const text=JSON.stringify(display.events.shift());const len=lengthBytesUTF8(text);const ptr=_malloc(len+1);stringToUTF8(text,ptr,len+1);HEAPU32[lenPtr>>2]=len;return ptr},x:(canvasPtr,ptr,capacity,stride)=>{omnipython_get_display(UTF8ToString(canvasPtr)).eventRing=ptr?{ptr,capacity,stride}:null},Ia:()=>{const state=omnipython_state;if(state.animation){cancelAnimationFrame(state.animation);state.animation=0}for(const display of state.displays.values())if(display.canvas)omnipython_release_canvas(display.canvas);state.displays.clear();state.firedTimers.length=0;for(const timer of state.timers.values())timer.periodic?clearInterval(timer.handle):clearTimeout(timer.handle);state.timers.clear();for(const source of state.audioSources)source.stop();state.audioSources.clear();state.audioQueuedBytes=0;state.audioEnd=state.audioContext?.currentTime||0;state.inputFrames.length=0},wa:(urlPtr,statusPtr,lenPtr,finalUrlPtr)=>Asyncify.handleSleep(wakeUp=>{const url=UTF8ToString(urlPtr);const controller=new AbortController;let settled=false;let interrupted=false;const finish=(ptr,status,len,outUrl)=>{if(settled){if(ptr)_free(ptr);if(outUrl)_free(outUrl);return}settled=true;Module.jspiInterrupt=null;HEAP32[statusPtr>>2]=status;HEAPU32[lenPtr>>2]=len;HEAPU32[finalUrlPtr>>2]=outUrl;wakeUp(ptr)};Module.jspiInterrupt={resolve:()=>{if(settled||interrupted)return;interrupted=true;controller.abort();mp_js_schedule_yield(()=>finish(0,-1,0,0))}};(async()=>{let ptr=0;let outUrl=0;try{const response=await fetch(url,{signal:controller.signal});if(settled||interrupted)return;const bytes=new Uint8Array(await response.arrayBuffer());if(settled||interrupted)return;ptr=_malloc(bytes.length||1);HEAPU8.set(bytes,ptr);const urlLen=lengthBytesUTF8(response.url);outUrl=_malloc(urlLen+1);stringToUTF8(response.url,outUrl,urlLen+1);if(interrupted){finish(0,-1,0,0);_free(ptr);_free(outUrl);return}finish(ptr,response.status,bytes.length,outUrl);ptr=0;outUrl=0}catch(error){if(ptr)_free(ptr);if(outUrl)_free(outUrl);if(interrupted){finish(0,-1,0,0);return}if(!settled){console.error("OmniPython fetch failed",error);finish(0,0,0,0)}}})()}),va:ms=>_mp_js_delay_ms(ms),Ca:id=>{const t=omnipython_state.timers.get(id);if(t){t.periodic?clearInterval(t.handle):clearTimeout(t.handle);omnipython_state.timers.delete(id)}omnipython_drop_fired(id)},y:_omnipython_timer_flush_later,Ha:()=>{const state=omnipython_state;if(!state.firedTimers.length)return-1;const id=state.firedTimers.shift();state.timerDeliveries.push({id,at:performance.now()});if(state.timerDeliveries.length>512)state.timerDeliveries.shift();return id},q:()=>omnipython_state.firedTimers.length,Da:(id,delay,periodic)=>{const state=omnipython_state;const old=state.timers.get(id);if(old)old.periodic?clearInterval(old.handle):clearTimeout(old.handle);omnipython_drop_fired(id);const fire=()=>{if(!periodic)state.timers.delete(id);state.timerFirings.push({id,at:performance.now()});if(state.timerFirings.length>512)state.timerFirings.shift();const idle=typeof Asyncify==="undefined"||!Asyncify.currData;if(idle&&!state.firedTimers.length&&Module._omnipython_timer_dispatch)omnipython_dispatch_timer(id);else if(!state.firedTimers.includes(id)){state.firedTimers.push(id);if(idle)_omnipython_timer_flush_later()}if(!state.feedingRepl&&(Asyncify.currData||Module._mp_js_stdin_pending?.()))setTimeout(omnipython_feed_repl,0)};const handle=periodic?setInterval(fire,delay):setTimeout(fire,delay);state.timers.set(id,{handle,periodic})},ia:function(out){const ret=proxy_convert_mp_to_js_obj_jsside(out);const js_obj=PyProxy.toJs(ret);proxy_convert_js_to_mp_obj_jsside(js_obj,out)},ja:function(out){const ret=proxy_convert_mp_to_js_obj_jsside(out);proxy_convert_js_to_mp_obj_jsside_force_double_proxy(ret,out)},X:function(js_ref){if(js_ref>=PROXY_JS_REF_NUM_STATIC){proxy_js_ref_map.delete(proxy_js_ref[js_ref]);proxy_js_ref[js_ref]=void 0;if(js_ref<proxy_js_ref_next)proxy_js_ref_next=js_ref}},u:function(jsref,attr_ptr,value_ref){const attr=UTF8ToString(attr_ptr);const value=proxy_convert_mp_to_js_obj_jsside(value_ref);proxy_js_ref[jsref][attr]=value}};var wasmExports;wasmExports=await async function(){function receiveInstance(instance){wasmExports=instance.exports;wasmExports=Asyncify.instrumentWasmExports(wasmExports);assignWasmExports(wasmExports);updateMemoryViews();return wasmExports}var info=getWasmImports();var instantiateWasm=Module["instantiateWasm"];if(instantiateWasm)return new Promise(resolve=>{instantiateWasm(info,inst=>resolve(receiveInstance(inst)))});wasmBinaryFile??=findWasmBinary();var result=await instantiateAsync(void 0,wasmBinaryFile,info);var exports=function(result){return receiveInstance(result["instance"])}(result);return exports}();await async function(){preRun();if(runDependencies)await resolveRunDependencies();var setStatus=Module["setStatus"];if(setStatus){setStatus("Running...");await new Promise(resolve=>setTimeout(resolve,1));setTimeout(setStatus,1,"")}if(ABORT)return;initRuntime();Module["onRuntimeInitialized"]?.();postRun()}();
;return Module}export default _createMicroPythonModule;
/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2023-2024 Damien P. George
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

// Options:
// - pystack: size in words of the MicroPython Python stack.
// - heapsize: size in bytes of the MicroPython GC heap.
// - url: location to load `micropython.mjs`.
// - stdin: function to return input characters.
// - stdout: function that takes one argument, and is passed lines of stdout
//   output as they are produced.  By default this is handled by Emscripten
//   and in a browser goes to console, in node goes to process.stdout.write.
// - stderr: same behaviour as stdout but for error output.
// - linebuffer: whether to buffer line-by-line to stdout/stderr.
export async function loadMicroPython(options) {
    const { pystack, heapsize, url, stdin, stdout, stderr, linebuffer } =
        Object.assign(
            { pystack: 2 * 1024, heapsize: 1024 * 1024, linebuffer: true },
            options,
        );
    let Module = {};
    Module.locateFile = (path, scriptDirectory) =>
        url || scriptDirectory + path;
    Module._textDecoder = new TextDecoder();
    if (stdin !== undefined) {
        Module.stdin = stdin;
    }
    if (stdout !== undefined) {
        if (linebuffer) {
            Module._stdoutBuffer = [];
            Module.stdout = (c) => {
                if (c === 10) {
                    stdout(
                        Module._textDecoder.decode(
                            new Uint8Array(Module._stdoutBuffer),
                        ),
                    );
                    Module._stdoutBuffer = [];
                } else {
                    Module._stdoutBuffer.push(c);
                }
            };
        } else {
            Module.stdout = (c) => stdout(new Uint8Array([c]));
        }
    }
    if (stderr !== undefined) {
        if (linebuffer) {
            Module._stderrBuffer = [];
            Module.stderr = (c) => {
                if (c === 10) {
                    stderr(
                        Module._textDecoder.decode(
                            new Uint8Array(Module._stderrBuffer),
                        ),
                    );
                    Module._stderrBuffer = [];
                } else {
                    Module._stderrBuffer.push(c);
                }
            };
        } else {
            Module.stderr = (c) => stderr(new Uint8Array([c]));
        }
    }
    Module = await _createMicroPythonModule(Module);
    globalThis.Module = Module;
    if (Module.mpAsyncifySuspended) {
        // A Wasm stack remains live even after control returns to the host.
        // Keep the ccall completion promise, which includes its stack cleanup.
        const ccall = Module.ccall;
        Module.ccall = (...args) => {
            mp_js_require_ready();
            const result = ccall(...args);
            if (Module.mpAsyncifySuspended()) {
                Module.mpAsyncifyPending = result.then(() => {}, () => {});
            }
            return result;
        };
        // Many synchronous APIs allocate before reaching ccall.
        const malloc = Module._malloc;
        Module._malloc = (size) => {
            mp_js_require_ready();
            return malloc(size);
        };
    }
    // On a jspi build, jsffi.run_sync() suspends until its promise is
    // fulfilled or rejected.  But a KeyboardInterrupt must also end that
    // wait.  The solution is to wrap the interrupt function.  While
    // run_sync() is suspended, js_run_sync_wait (in modjsffi.c) also
    // waits on Module.jspiInterrupt.  ccall finds this function by name
    // on Module, so every caller gets the wrapped one.
    const schedKeyboardInterrupt = Module._mp_sched_keyboard_interrupt;
    Module._mp_sched_keyboard_interrupt = () => {
        if (Module.jspiInterrupt) {
            // run_sync() is suspended.  Wake it and let it raise the
            // KeyboardInterrupt itself, so no other code can receive
            // the interrupt first.
            Module.jspiInterrupt.resolve();
        } else {
            schedKeyboardInterrupt();
        }
    };
    proxy_js_init();
    const pyimport = (name) => {
        const value = Module._malloc(3 * 4);
        Module.ccall(
            "mp_js_do_import",
            "null",
            ["string", "pointer"],
            [name, value],
        );
        return proxy_convert_mp_to_js_obj_jsside_with_free(value);
    };
    Module.ccall(
        "mp_js_init",
        "null",
        ["number", "number"],
        [pystack, heapsize],
    );
    Module.ccall("proxy_c_init", "null", [], []);
    return {
        _module: Module,
        PyProxy: PyProxy,
        FS: Module.FS,
        globals: {
            __dict__: pyimport("__main__").__dict__,
            get(key) {
                return this.__dict__[key];
            },
            set(key, value) {
                this.__dict__[key] = value;
            },
            delete(key) {
                delete this.__dict__[key];
            },
        },
        registerJsModule(name, module) {
            const value = Module._malloc(3 * 4);
            proxy_convert_js_to_mp_obj_jsside(module, value);
            Module.ccall(
                "mp_js_register_js_module",
                "null",
                ["string", "pointer"],
                [name, value],
            );
            Module._free(value);
        },
        softReset() {
            Module.ccall("mp_js_deinit", "null", [], []);
            proxy_js_init();
            Module.ccall(
                "mp_js_init",
                "null",
                ["number", "number"],
                [pystack, heapsize],
            );
            Module.ccall("proxy_c_init", "null", [], []);
            this.globals.__dict__ = pyimport("__main__").__dict__;
        },
        pyimport: pyimport,
        runPython(code) {
            const len = Module.lengthBytesUTF8(code);
            const buf = Module._malloc(len + 1);
            Module.stringToUTF8(code, buf, len + 1);
            const value = Module._malloc(3 * 4);
            Module.ccall(
                "mp_js_do_exec",
                "number",
                ["pointer", "number", "pointer"],
                [buf, len, value],
            );
            Module._free(buf);
            return proxy_convert_mp_to_js_obj_jsside_with_free(value);
        },
        async runPythonAsync(code) {
            return mp_js_when_ready(async () => {
                const len = Module.lengthBytesUTF8(code);
                const buf = Module._malloc(len + 1);
                Module.stringToUTF8(code, buf, len + 1);
                const value = Module._malloc(3 * 4);
                // On a jspi build this ccall returns a promise, because the
                // code may suspend in jsffi.run_sync(); "value" is only valid
                // once that promise is fulfilled.  On other builds the await
                // passes the return value straight through.
                await Module.ccall(
                    "mp_js_do_exec_async",
                    "number",
                    ["pointer", "number", "pointer"],
                    [buf, len, value],
                    { async: true },
                );
                Module._free(buf);
                const ret = proxy_convert_mp_to_js_obj_jsside_with_free(value);
                if (ret instanceof PyProxyThenable) {
                    return Promise.resolve(ret);
                }
                return ret;
            });
        },
        replInit() {
            Module.ccall("mp_js_repl_init", "null", ["null"]);
        },
        replProcessChar(chr) {
            return Module.ccall(
                "mp_js_repl_process_char",
                "number",
                ["number"],
                [chr],
            );
        },
        // Needed if the GC/asyncify is enabled.  On a jspi build the REPL
        // may suspend in jsffi.run_sync(), so characters are processed one
        // at a time: each ccall starts only after the previous one has
        // finished, which queues anything typed while a line is suspended.
        // The one exception is the interrupt character (Ctrl-C), which
        // interrupts the suspended line at once instead of waiting.
        async replProcessCharWithAsyncify(chr) {
            if (Module.jspiInterrupt) {
                const interruptChar = (Module.mpAsyncifyInterruptChar === -1
                    ? Module.mpAsyncifyIdleInterruptChar ?? -1
                    : Module.mpAsyncifyInterruptChar) ?? Module.ccall(
                    "mp_hal_get_interrupt_char",
                    "number",
                    [],
                    [],
                );
                if (chr === interruptChar) {
                    Module._mp_sched_keyboard_interrupt();
                    return 0;
                }
            }
            const previous = Module.replPending ?? Promise.resolve();
            const current = previous.then(() => mp_js_when_ready(() =>
                Module.ccall(
                    "mp_js_repl_process_char_async",
                    "number",
                    ["number"],
                    [chr],
                    { async: true },
                ),
            ));
            Module.replPending = current.catch(() => {});
            return current;
        },
    };
}

globalThis.loadMicroPython = loadMicroPython;

async function runCLI() {
    const fs = await import("fs");
    let heap_size = 128 * 1024;
    let contents = "";
    let repl = true;

    for (let i = 2; i < process.argv.length; i++) {
        if (process.argv[i] === "-X" && i < process.argv.length - 1) {
            if (process.argv[i + 1].includes("heapsize=")) {
                heap_size = parseInt(process.argv[i + 1].split("heapsize=")[1]);
                const suffix = process.argv[i + 1].substr(-1).toLowerCase();
                if (suffix === "k") {
                    heap_size *= 1024;
                } else if (suffix === "m") {
                    heap_size *= 1024 * 1024;
                }
                ++i;
            }
        } else {
            contents += fs.readFileSync(process.argv[i], "utf8");
            repl = false;
        }
    }

    if (process.stdin.isTTY === false) {
        contents = fs.readFileSync(0, "utf8");
        repl = false;
    }

    const mp = await loadMicroPython({
        heapsize: heap_size,
        stdout: (data) => process.stdout.write(data),
        linebuffer: false,
    });

    if (repl) {
        mp.replInit();
        process.stdin.setRawMode(true);
        process.stdin.on("data", (data) => {
            for (let i = 0; i < data.length; i++) {
                mp.replProcessCharWithAsyncify(data[i]).then((result) => {
                    if (result) {
                        process.exit();
                    }
                });
            }
        });
    } else {
        // If the script to run ends with a running of the asyncio main loop, then inject
        // a simple `asyncio.run` hook that starts the main task.  This is primarily to
        // support running the standard asyncio tests.
        if (contents.endsWith("asyncio.run(main())\n")) {
            const asyncio = mp.pyimport("asyncio");
            asyncio.run = async (task) => {
                await asyncio.create_task(task);
            };
        }

        try {
            mp.runPython(contents);
        } catch (error) {
            if (error.name === "PythonError") {
                if (error.type === "SystemExit") {
                    // SystemExit, this is a valid exception to successfully end a script.
                } else {
                    // An unhandled Python exception, print in out.
                    console.error(error.message);
                }
            } else {
                // A non-Python exception.  Re-raise it.
                throw error;
            }
        }
    }
}

// Check if Node is running (equivalent to ENVIRONMENT_IS_NODE).
if (
    typeof process === "object" &&
    typeof process.versions === "object" &&
    typeof process.versions.node === "string"
) {
    // Check if this module is run from the command line via `node micropython.mjs`.
    //
    // See https://stackoverflow.com/questions/6398196/detect-if-called-through-require-or-directly-by-command-line/66309132#66309132
    //
    // Note:
    // - `resolve()` is used to handle symlinks
    // - `includes()` is used to handle cases where the file extension was omitted when passed to node

    if (process.argv.length > 1) {
        const path = await import("path");
        const url = await import("url");

        const pathToThisFile = path.resolve(url.fileURLToPath(import.meta.url));
        const pathPassedToNode = path.resolve(process.argv[1]);
        const isThisFileBeingRunViaCLI =
            pathToThisFile.includes(pathPassedToNode);

        if (isThisFileBeingRunViaCLI) {
            runCLI();
        }
    }
}
/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2023-2024 Damien P. George
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

class PyProxy {
    constructor(ref) {
        this._ref = ref;
    }

    // Convert js_obj -- which is possibly a PyProxy -- to a JavaScript object.
    static toJs(js_obj) {
        if (!(js_obj instanceof PyProxy)) {
            return js_obj;
        }

        const obj_data = Module._malloc(2 * 4);
        const type = Module.ccall(
            "proxy_c_to_js_get_type_and_data",
            "number",
            ["number", "pointer"],
            [js_obj._ref, obj_data],
        );

        let js_obj_out;
        if (type === 1 || type === 2) {
            // List or tuple.
            const item = Module._malloc(3 * 4);
            const len = Module.getValue(obj_data, "i32");
            const items_ptr = Module.getValue(obj_data + 4, "i32");
            const js_array = [];
            for (let i = 0; i < len; ++i) {
                Module.ccall(
                    "proxy_convert_mp_to_js_obj_cside",
                    "null",
                    ["pointer", "pointer"],
                    [Module.getValue(items_ptr + i * 4, "i32"), item],
                );
                const js_item = proxy_convert_mp_to_js_obj_jsside(item);
                js_array.push(PyProxy.toJs(js_item));
            }
            Module._free(item);
            js_obj_out = js_array;
        } else if (type === 3) {
            // Dict.
            const item = Module._malloc(3 * 4);
            const alloc = Module.getValue(obj_data, "i32");
            const table_ptr = Module.getValue(obj_data + 4, "i32");
            const js_dict = {};
            for (let i = 0; i < alloc; ++i) {
                const mp_key = Module.getValue(table_ptr + i * 8, "i32");
                if (mp_key > 8) {
                    // Convert key to JS object.
                    Module.ccall(
                        "proxy_convert_mp_to_js_obj_cside",
                        "null",
                        ["pointer", "pointer"],
                        [mp_key, item],
                    );
                    const js_key = proxy_convert_mp_to_js_obj_jsside(item);

                    // Convert value to JS object.
                    const mp_value = Module.getValue(
                        table_ptr + i * 8 + 4,
                        "i32",
                    );
                    Module.ccall(
                        "proxy_convert_mp_to_js_obj_cside",
                        "null",
                        ["pointer", "pointer"],
                        [mp_value, item],
                    );
                    const js_value = proxy_convert_mp_to_js_obj_jsside(item);

                    // Populate JS dict.
                    js_dict[js_key] = PyProxy.toJs(js_value);
                }
            }
            Module._free(item);
            js_obj_out = js_dict;
        } else if (type === 4) {
            // Buffer protocol; create a copy of the data to a new Uint8Array.
            const len = Module.getValue(obj_data, "i32");
            const buf = Module.getValue(obj_data + 4, "i32");
            js_obj_out = Module.HEAPU8.slice(buf, buf + len);
        } else {
            // Cannot convert to JS, leave as a PyProxy.
            js_obj_out = js_obj;
        }

        Module._free(obj_data);
        return js_obj_out;
    }
}

// This handler's goal is to allow minimal introspection
// of Python references from the JS world/utilities.
const py_proxy_handler = {
    isExtensible() {
        return true;
    },
    ownKeys(target) {
        const value = Module._malloc(3 * 4);
        Module.ccall(
            "proxy_c_to_js_dir",
            "null",
            ["number", "pointer"],
            [target._ref, value],
        );
        const dir = proxy_convert_mp_to_js_obj_jsside_with_free(value);
        return PyProxy.toJs(dir).filter((attr) => !attr.startsWith("__"));
    },
    getOwnPropertyDescriptor(target, prop) {
        return {
            value: target[prop],
            enumerable: true,
            writable: true,
            configurable: true,
        };
    },
    has(target, prop) {
        // avoid throwing on `Symbol() in proxy` checks
        if (typeof prop !== "string") {
            // returns true only on iterator because other
            // symbols are not considered in the `get` trap
            return prop === Symbol.iterator;
        }
        return Module.ccall(
            "proxy_c_to_js_has_attr",
            "number",
            ["number", "string"],
            [target._ref, prop],
        );
    },
    get(target, prop) {
        if (prop === "_ref") {
            return target._ref;
        }

        // ignore both then and all symbols but Symbol.iterator
        if (prop === "then" || typeof prop !== "string") {
            if (prop === Symbol.iterator) {
                // Get the Python object iterator, and return a JavaScript generator.
                const iter_ref = Module.ccall(
                    "proxy_c_to_js_get_iter",
                    "number",
                    ["number"],
                    [target._ref],
                );
                return function* () {
                    const value = Module._malloc(3 * 4);
                    while (true) {
                        const valid = Module.ccall(
                            "proxy_c_to_js_iternext",
                            "number",
                            ["number", "pointer"],
                            [iter_ref, value],
                        );
                        if (!valid) {
                            break;
                        }
                        yield proxy_convert_mp_to_js_obj_jsside(value);
                    }
                    Module._free(value);
                };
            }
            return undefined;
        }

        const value = Module._malloc(3 * 4);
        Module.ccall(
            "proxy_c_to_js_lookup_attr",
            "null",
            ["number", "string", "pointer"],
            [target._ref, prop, value],
        );
        return proxy_convert_mp_to_js_obj_jsside_with_free(value);
    },
    set(target, prop, value) {
        const value_conv = Module._malloc(3 * 4);
        proxy_convert_js_to_mp_obj_jsside(value, value_conv);
        const ret = Module.ccall(
            "proxy_c_to_js_store_attr",
            "number",
            ["number", "string", "number"],
            [target._ref, prop, value_conv],
        );
        Module._free(value_conv);
        return ret;
    },
    deleteProperty(target, prop) {
        return Module.ccall(
            "proxy_c_to_js_delete_attr",
            "number",
            ["number", "string"],
            [target._ref, prop],
        );
    },
};

// PyProxy of a Python generator, that implements the thenable interface.
class PyProxyThenable {
    constructor(ref) {
        this._ref = ref;
        this._generation = globalThis.proxy_js_generation;
    }

    // Resume the generator with a value to receive ("send") or an
    // exception to raise ("throw_"); the unused one is null.  "resolve"
    // and "reject" settle the promise waiting on the generator.  The
    // four arguments go to C in "values", which also carries the result
    // back.  On a jspi build the ccall returns a promise, hence the await.
    // An error from the resume (for example the generator yielding
    // something that is not a promise) rejects the waiting promise.  It
    // cannot be thrown instead: this function is async, so a throw
    // would only reject its own, unobserved promise.
    async _resume(send, throw_, resolve, reject) {
        if (Module.mpAsyncifySuspended?.()) {
            return mp_js_when_ready(() => this._resume(send, throw_, resolve, reject));
        }
        if (this._generation !== globalThis.proxy_js_generation) {
            // The interpreter this generator belonged to is gone; its ref
            // would resolve to an arbitrary object in the current one.  The
            // promise machinery calls this spontaneously, so settle the
            // chain instead of throwing into it.
            reject(new Error("PyProxyThenable outlived its interpreter"));
            return undefined;
        }
        try {
            const values = Module._malloc(5 * 3 * 4);
            proxy_convert_js_to_mp_obj_jsside(resolve, values + 1 * 3 * 4);
            proxy_convert_js_to_mp_obj_jsside(reject, values + 2 * 3 * 4);
            proxy_convert_js_to_mp_obj_jsside(send, values + 3 * 3 * 4);
            proxy_convert_js_to_mp_obj_jsside(throw_, values + 4 * 3 * 4);
            await Module.ccall(
                "proxy_c_to_js_resume",
                "null",
                ["number", "pointer"],
                [this._ref, values],
                { async: true },
            );
            return proxy_convert_mp_to_js_obj_jsside_with_free(values);
        } catch (error) {
            reject(error);
        }
    }

    then(resolve, reject) {
        return this._resume(null, null, resolve, reject);
    }
}
/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2023-2024 Damien P. George
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

// Number of static entries at the start of proxy_js_ref.
const PROXY_JS_REF_NUM_STATIC = 2;

// These constants should match the constants in proxy_c.c.

const PROXY_KIND_MP_EXCEPTION = -1;
const PROXY_KIND_MP_NULL = 0;
const PROXY_KIND_MP_NONE = 1;
const PROXY_KIND_MP_BOOL = 2;
const PROXY_KIND_MP_INT = 3;
const PROXY_KIND_MP_FLOAT = 4;
const PROXY_KIND_MP_STR = 5;
const PROXY_KIND_MP_CALLABLE = 6;
const PROXY_KIND_MP_GENERATOR = 7;
const PROXY_KIND_MP_OBJECT = 8;
const PROXY_KIND_MP_JSPROXY = 9;
const PROXY_KIND_MP_EXISTING = 10;

const PROXY_KIND_JS_UNDEFINED = 0;
const PROXY_KIND_JS_NULL = 1;
const PROXY_KIND_JS_BOOLEAN = 2;
const PROXY_KIND_JS_INTEGER = 3;
const PROXY_KIND_JS_DOUBLE = 4;
const PROXY_KIND_JS_STRING = 5;
const PROXY_KIND_JS_OBJECT_EXISTING = 6;
const PROXY_KIND_JS_OBJECT = 7;
const PROXY_KIND_JS_PYPROXY = 8;

class PythonError extends Error {
    constructor(exc_type, exc_details) {
        super(exc_details);
        this.name = "PythonError";
        this.type = exc_type;
    }
}

// Ordinary callbacks keep their synchronous return value when the VM is
// running or idle. While Asyncify holds a stack, defer the whole entry,
// including argument conversion. Another waiter may suspend first.
function mp_js_when_ready(call) {
    if (Module.mpAsyncifySuspended?.()) {
        return Module.mpAsyncifyPending.then(() => mp_js_when_ready(call));
    }
    return call();
}

function mp_js_require_ready() {
    if (Module.mpAsyncifySuspended?.()) {
        throw new Error("MicroPython is suspended in Asyncify");
    }
}

function proxy_js_init() {
    // Proxy state lives on globalThis and is shared by every interpreter
    // instance loaded from this module.  Each (re)init starts a new
    // generation; wrappers handed to the browser (setTimeout callbacks,
    // event listeners, promise handlers) record the generation they were
    // created in, so ones that outlive their interpreter go inert instead
    // of calling into the current interpreter with a recycled index --
    // which resolves to an arbitrary, unrelated object.
    globalThis.proxy_js_generation =
        (globalThis.proxy_js_generation || 0) + 1;
    globalThis.proxy_js_ref = [globalThis, undefined];
    globalThis.proxy_js_ref_next = PROXY_JS_REF_NUM_STATIC;
    globalThis.proxy_js_ref_map = new Map();
    globalThis.proxy_js_ref_map.set(globalThis, 0);
    globalThis.proxy_js_map = new Map();
    globalThis.proxy_js_existing = [undefined];
    const refs = globalThis.proxy_js_map;
    globalThis.pyProxyFinalizationRegistry = new FinalizationRegistry(
        ({ id, ref }) => mp_js_when_ready(() => {
            if (refs === globalThis.proxy_js_map && refs.get(id) === ref) {
                refs.delete(id);
                Module.ccall("proxy_c_free_obj", "null", ["number"], [id]);
            }
        }),
    );
}

// Check if the c_ref (Python proxy index) has a corresponding JavaScript-side PyProxy
// associated with it.  If so, take a concrete reference to this PyProxy from the WeakRef
// and put it in proxy_js_existing, to be referenced and reused by PROXY_KIND_MP_EXISTING.
function proxy_js_check_existing(c_ref) {
    const existing_obj = globalThis.proxy_js_map.get(c_ref)?.deref();
    if (existing_obj === undefined) {
        return -1;
    }

    // Search for a free slot in proxy_js_existing.
    for (let i = 0; i < globalThis.proxy_js_existing.length; ++i) {
        if (globalThis.proxy_js_existing[i] === undefined) {
            // Free slot found, put existing_obj here and return the index.
            globalThis.proxy_js_existing[i] = existing_obj;
            return i;
        }
    }

    // No free slot, so append to proxy_js_existing and return the new index.
    globalThis.proxy_js_existing.push(existing_obj);
    return globalThis.proxy_js_existing.length - 1;
}

// The `js_obj` argument cannot be `undefined`.
// Returns an integer reference to the given `js_obj`.
function proxy_js_add_obj(js_obj) {
    // Search for the first free slot in proxy_js_ref.
    while (proxy_js_ref_next < proxy_js_ref.length) {
        if (proxy_js_ref[proxy_js_ref_next] === undefined) {
            // Free slot found, reuse it.
            const id = proxy_js_ref_next;
            ++proxy_js_ref_next;
            proxy_js_ref[id] = js_obj;
            proxy_js_ref_map.set(js_obj, id);
            return id;
        }
        ++proxy_js_ref_next;
    }

    // No free slots, so grow proxy_js_ref by one (append at the end of the array).
    const id = proxy_js_ref.length;
    proxy_js_ref[id] = js_obj;
    proxy_js_ref_next = proxy_js_ref.length;
    proxy_js_ref_map.set(js_obj, id);
    return id;
}

function proxy_call_python(target, argumentsList) {
    let args = 0;

    // Strip trailing "undefined" arguments.
    while (
        argumentsList.length > 0 &&
        argumentsList[argumentsList.length - 1] === undefined
    ) {
        argumentsList.pop();
    }

    if (argumentsList.length > 0) {
        // TODO use stackAlloc/stackRestore?
        args = Module._malloc(argumentsList.length * 3 * 4);
        for (const i in argumentsList) {
            proxy_convert_js_to_mp_obj_jsside(
                argumentsList[i],
                args + i * 3 * 4,
            );
        }
    }
    const value = Module._malloc(3 * 4);
    Module.ccall(
        "proxy_c_to_js_call",
        "null",
        ["number", "number", "number", "pointer"],
        [target, argumentsList.length, args, value],
    );
    if (argumentsList.length > 0) {
        Module._free(args);
    }
    const ret = proxy_convert_mp_to_js_obj_jsside_with_free(value);
    if (ret instanceof PyProxyThenable) {
        // In Python when an async function is called it creates the
        // corresponding "generator", which must then be executed at
        // the top level by an asyncio-like scheduler.  In JavaScript
        // the semantics for async functions is that they are started
        // immediately (their non-async prefix code is executed immediately)
        // and only if they await do they return a Promise to delay the
        // execution of the remainder of the function.
        //
        // Emulate the JavaScript behaviour here by resolving the Python
        // async function.  We assume that the caller who gets this
        // return is JavaScript.
        return Promise.resolve(ret);
    }
    return ret;
}

function proxy_convert_js_to_mp_obj_jsside_helper(js_obj, out, allow_pyproxy) {
    let kind;
    if (js_obj === undefined) {
        kind = PROXY_KIND_JS_UNDEFINED;
    } else if (js_obj === null) {
        kind = PROXY_KIND_JS_NULL;
    } else if (typeof js_obj === "boolean") {
        kind = PROXY_KIND_JS_BOOLEAN;
        Module.setValue(out + 4, js_obj, "i32");
    } else if (typeof js_obj === "number") {
        if (Number.isInteger(js_obj)) {
            kind = PROXY_KIND_JS_INTEGER;
            Module.setValue(out + 4, js_obj, "i32");
        } else {
            kind = PROXY_KIND_JS_DOUBLE;
            // double must be stored to an address that's a multiple of 8
            const temp = (out + 4) & ~7;
            Module.setValue(temp, js_obj, "double");
            const double_lo = Module.getValue(temp, "i32");
            const double_hi = Module.getValue(temp + 4, "i32");
            Module.setValue(out + 4, double_lo, "i32");
            Module.setValue(out + 8, double_hi, "i32");
        }
    } else if (typeof js_obj === "string") {
        kind = PROXY_KIND_JS_STRING;
        const len = Module.lengthBytesUTF8(js_obj);
        const buf = Module._malloc(len + 1);
        Module.stringToUTF8(js_obj, buf, len + 1);
        Module.setValue(out + 4, len, "i32");
        Module.setValue(out + 8, buf, "i32");
    } else if (
        allow_pyproxy &&
        (js_obj instanceof PyProxy ||
            (typeof js_obj === "function" && "_ref" in js_obj) ||
            js_obj instanceof PyProxyThenable)
    ) {
        kind = PROXY_KIND_JS_PYPROXY;
        Module.setValue(out + 4, js_obj._ref, "i32");
    } else {
        let id;
        // See if there is an existing JsProxy reference, and use that if there is.
        const existing_ref = proxy_js_ref_map.get(js_obj);
        if (existing_ref !== undefined) {
            kind = PROXY_KIND_JS_OBJECT_EXISTING;
            id = existing_ref;
        } else {
            kind = PROXY_KIND_JS_OBJECT;
            id = proxy_js_add_obj(js_obj);
        }
        Module.setValue(out + 4, id, "i32");
    }
    Module.setValue(out + 0, kind, "i32");
}

function proxy_convert_js_to_mp_obj_jsside(js_obj, out) {
    proxy_convert_js_to_mp_obj_jsside_helper(js_obj, out, true);
}

function proxy_convert_js_to_mp_obj_jsside_force_double_proxy(js_obj, out) {
    proxy_convert_js_to_mp_obj_jsside_helper(js_obj, out, false);
}

function proxy_convert_mp_to_js_obj_jsside(value) {
    const kind = Module.getValue(value, "i32");
    let obj;
    if (kind === PROXY_KIND_MP_EXCEPTION) {
        // Exception
        const str_len = Module.getValue(value + 4, "i32");
        const str_ptr = Module.getValue(value + 8, "i32");
        const str = Module.UTF8ToString(str_ptr, str_len);
        Module._free(str_ptr);
        const str_split = str.split("\x04");
        throw new PythonError(str_split[0], str_split[1]);
    }
    if (kind === PROXY_KIND_MP_NULL) {
        // MP_OBJ_NULL
        throw new Error("NULL object");
    }
    if (kind === PROXY_KIND_MP_NONE) {
        // None
        obj = null;
    } else if (kind === PROXY_KIND_MP_BOOL) {
        // bool
        obj = Module.getValue(value + 4, "i32") ? true : false;
    } else if (kind === PROXY_KIND_MP_INT) {
        // int
        obj = Module.getValue(value + 4, "i32");
    } else if (kind === PROXY_KIND_MP_FLOAT) {
        // float
        // double must be loaded from an address that's a multiple of 8
        const temp = (value + 4) & ~7;
        const double_lo = Module.getValue(value + 4, "i32");
        const double_hi = Module.getValue(value + 8, "i32");
        Module.setValue(temp, double_lo, "i32");
        Module.setValue(temp + 4, double_hi, "i32");
        obj = Module.getValue(temp, "double");
    } else if (kind === PROXY_KIND_MP_STR) {
        // str
        const str_len = Module.getValue(value + 4, "i32");
        const str_ptr = Module.getValue(value + 8, "i32");
        obj = Module.UTF8ToString(str_ptr, str_len);
    } else if (kind === PROXY_KIND_MP_JSPROXY) {
        // js proxy
        const id = Module.getValue(value + 4, "i32");
        obj = proxy_js_ref[id];
    } else if (kind === PROXY_KIND_MP_EXISTING) {
        const id = Module.getValue(value + 4, "i32");
        obj = globalThis.proxy_js_existing[id];
        globalThis.proxy_js_existing[id] = undefined;
    } else {
        // obj
        const id = Module.getValue(value + 4, "i32");
        if (kind === PROXY_KIND_MP_CALLABLE) {
            const generation = globalThis.proxy_js_generation;
            obj = (...args) => mp_js_when_ready(() => {
                if (generation !== globalThis.proxy_js_generation) {
                    // The interpreter this callable belonged to is gone.
                    // Behave like a cleared timer: do nothing.
                    return undefined;
                }
                // Hold the callable (and thus its Python reference) until entry.
                return proxy_call_python(obj._ref, args);
            });
            obj._ref = id;
        } else if (kind === PROXY_KIND_MP_GENERATOR) {
            obj = new PyProxyThenable(id);
        } else {
            // PROXY_KIND_MP_OBJECT
            const target = new PyProxy(id);
            obj = new Proxy(target, py_proxy_handler);
        }
        const ref = new WeakRef(obj);
        globalThis.pyProxyFinalizationRegistry.register(obj, { id, ref });
        globalThis.proxy_js_map.set(id, ref);
    }
    return obj;
}

function proxy_convert_mp_to_js_obj_jsside_with_free(value) {
    const ret = proxy_convert_mp_to_js_obj_jsside(value);
    Module._free(value);
    return ret;
}

function python_index_semantics(target, index_in) {
    let index = index_in;
    if (typeof index === "number") {
        if (index < 0) {
            index += target.length;
        }
        if (index < 0 || index >= target.length) {
            throw new PythonError("IndexError", "index out of range");
        }
    }
    return index;
}
