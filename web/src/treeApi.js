let wasmBytes = null;

// Downloads tree.wasm once; later calls reuse the bytes, so they work offline
function loadWasm() {
  if (!wasmBytes) {
    wasmBytes = fetch(window.wasmBinaryFile).then(response => {
      if (!response.ok) {
        throw new Error(`Failed to fetch tree.wasm: ${response.status}`);
      }
      return response.arrayBuffer();
    });
    wasmBytes.catch(() => { wasmBytes = null; });
  }
  return wasmBytes;
}

export async function createTree() {

  if (!window.TreeModule) {
    try {
      await new Promise((resolve, reject) => {
        const baseUrl = window.location.hostname === 'alekhinalex.github.io' 
          ? '/BinaryTree/' 
          : '/';
        
        fetch(`${baseUrl}tree.js`)
          .then(response => {
            if (!response.ok) {
              throw new Error(`Failed to fetch tree.js: ${response.status}`);
            }
            console.log('tree.js is accessible, proceeding with loading');
            
            const script = document.createElement('script');
            script.src = `${baseUrl}tree.js`;
            script.async = true;
            
            window.wasmBinaryFile = `${baseUrl}tree.wasm`;
            
            console.log('Script URL:', script.src);
            console.log('WASM URL:', window.wasmBinaryFile);
            
            script.onload = () => {
              console.log('WebAssembly script loaded successfully');
              resolve();
            };
            script.onerror = (e) => {
              console.error('Failed to load WebAssembly script:', e);
              reject(new Error(`Failed to load WebAssembly from ${script.src}`));
            };
            
            document.body.appendChild(script);
          })
          .catch(error => {
            console.error('Error checking tree.js availability:', error);
            reject(error);
          });
      });
    } catch (error) {
      console.error('WebAssembly loading error:', error);
      throw new Error(`WebAssembly loading error: ${error.message}`);
    }
  }
  
  try {
    if (typeof window.TreeModule !== 'function') {
      throw new Error('TreeModule is not properly loaded');
    }
    
    return await window.TreeModule({ wasmBinary: await loadWasm() });
  } catch (error) {
    console.error('TreeModule initialization error:', error);
    throw new Error(`TreeModule initialization error: ${error.message}`);
  }
}
