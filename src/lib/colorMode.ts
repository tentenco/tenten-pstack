export const COLOR_MODE_STORAGE_KEY = "tenten_pstack_mode_v1";
export const COLOR_MODE_ATTRIBUTE = "data-astryx-mode";
export const COLOR_MODE_BOOTSTRAP = `try{var m=localStorage.getItem(${JSON.stringify(COLOR_MODE_STORAGE_KEY)});if(m==="dark"||m==="light"){document.documentElement.setAttribute(${JSON.stringify(COLOR_MODE_ATTRIBUTE)},m)}}catch(e){}`;
