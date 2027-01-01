/* Chinese is the original, English is a complete companion language.
   Static text bindings preserve icons and existing DOM event listeners. */
(() => {
  "use strict";
  const english={
  "跳到作品": "Skip to works",
  "Sichil 首页": "Sichil home",
  "主导航": "Main navigation",
  "首页": "Home",
  "作品": "Works",
  "关于我": "About",
  "联系我": "Contact",
  "飘雪": "Snowfall",
  "背景音乐": "Background music",
  "播放音乐": "Play music",
  "关闭音乐": "Stop music",
  "当前浏览器无法播放音乐": "Music is unavailable in this browser",
  "电影画面动效": "Cinematic motion",
  "动态画面": "Motion",
  "关闭电影画面动效": "Turn off cinematic motion",
  "开启电影画面动效": "Turn on cinematic motion",
  "雪峰之上，红围巾随风飘起，旅人遥望满月和山谷里的灯火": "A red-scarfed traveler looks out over a snow-covered mountain valley and a full moon",
  "打开作品星图": "Open the project star map",
  "作品星图": "Star Map",
  "在代码与星光之间，构筑我的小小宇宙。": "Between code and starlight, I build a little universe of my own.",
  "探索作品": "Explore my work",
  "向下滚动查看作品": "Scroll down to selected works",
  "精选作品": "Selected Works",
  "轮播": "Carousel",
  "作品轮播控制": "Project carousel controls",
  "上一个作品": "Previous project",
  "下一个作品": "Next project",
  "暂停自动滚动": "Pause auto-scroll",
  "继续自动滚动": "Resume auto-scroll",
  "预览": "Preview",
  "访问": "Visit",
  "重播破冰": "Replay ice intro",
  "回到顶部": "Back to top",
  "关闭星图": "Close star map",
  "选择作品": "Choose a project",
  "上一站": "Previous",
  "下一站": "Next",
  "关闭": "Close",
  "你好，我是 Sichil": "Hello, I'm Sichil",
  "我是一名创意开发者，喜欢把脑海里的画面变成可以走进去的网页，也喜欢把故事的走向交给玩家。": "I'm a creative developer. I turn ideas into websites you can step into and stories whose direction is up to the player.",
  "想看雪，可以去雪夜小站坐坐。想体验另一段人生，就去异世界做一次选择吧。": "Visit Snowy Night Notes for a quiet moment in the snow, or explore a different life in the Otherworld Romance Simulator.",
  "关闭联系窗口": "Close contact dialog",
  "欢迎交流创意、技术与合作。": "Let's talk about creative ideas, technology, or potential collaborations.",
  "邮箱": "Email",
  "B站": "Bilibili",
  "X / 推特": "X / Twitter",
  "复制": "Copy",
  "复制 QQ 号": "Copy QQ ID",
  "复制邮箱": "Copy email address",
  "复制 B站名称": "Copy Bilibili username",
  "复制 X 用户名": "Copy X username",
  "已复制：": "Copied: ",
  "自动复制不可用，请选中联系方式后手动复制。": "Automatic copying is unavailable. Select the contact detail and copy it manually.",
  "请滚动鼠标滚轮": "Scroll the mouse wheel",
  "请向上滑动": "Swipe up",
  "破冰进入": "Break the ice to enter",
  "破冰进度": "Ice-breaking progress",
  "跳过": "Skip",
  "已跟随系统减少动态效果": "Reduced motion is enabled in your system",
  "关闭飘雪": "Turn off snowfall",
  "开启飘雪": "Turn on snowfall",
  "访问作品": "Visit project",
  "（新窗口）": " (opens in a new tab)",
  "个人博客": "Personal Blog",
  "走进 3D 小屋，翻看我的日常。": "Step into my 3D cabin and explore my daily life.",
  "互动空间": "Interactive space",
  "从花园小径走到门前，看看红信箱里有什么。点一下月亮，还能看见入夜后的小屋。": "Follow the garden path to the front door and see what's inside the red mailbox. Click the moon to see the cabin at night.",
  "走进小屋": "Enter the cabin",
  "博客前院实景，花园小径通往红瓦小屋": "The blog's front garden and path to a red-roofed cabin",
  "小屋": "Cabin",
  "黄昏的 Sichil 小屋，红瓦和圆窗下，花园里立着一只红信箱": "Sichil's cabin at dusk, with a red mailbox in the garden beneath red tiles and rounded windows",
  "雪夜小站": "Snowy Night Notes",
  "伴着落雪，读几篇编程随笔。": "A collection of coding notes, set against falling snow.",
  "个人随笔": "Personal essays",
  "喜欢安静的话，就在这里停一会儿。从第一篇文章读起，看看我怎么搭建小站，又为什么偏爱这样的排版。": "Stay a while if you enjoy quiet places. Read about how I built the site and why I chose its layout.",
  "去读文章": "Read the notes",
  "小站深色首页与最近发布的文章": "The dark homepage and latest articles",
  "小站": "Notes",
  "窗外雪落无声，桌灯照着摊开的笔记本和钢笔": "Snow falls outside as a desk lamp lights an open notebook and fountain pen",
  "弹弹堂对战": "Artillery Duel",
  "读风向，调角度，一炮越过障碍。": "Read the wind, adjust your angle, and arc a shot over obstacles.",
  "回合制弹射": "Turn-based artillery",
  "先选角色和地图，再和电脑来一场对决。留意每回合的风向，试试看能不能让炮弹越过障碍，落在对手脚边。": "Choose a character and map, then face the computer in a duel. Watch the wind each turn and see if you can land a shot beyond the obstacles.",
  "开始对战": "Play the duel",
  "几何空间地图上，一发炮弹飞向中央圆环": "A shot flies toward the central ring in a geometric arena",
  "对战": "Duel",
  "蓝发与紫发的两位对手在发光的几何平台上展开弹射对决": "Blue- and purple-haired opponents duel on glowing geometric platforms",
  "异世界恋爱模拟器": "Otherworld Romance Simulator",
  "在暮钟镇，选择与谁共度一生。": "Choose who to share your life with in Duskbell Town.",
  "互动叙事": "Interactive storytelling",
  "从第一声啼哭到最后一响暮钟，你会和谁共度一生？再来一次，你也许会遇见另一个人，走上一条全新的路。": "From the first cry to the final evening bell, who will share your life? Begin again to meet someone else and discover a different path.",
  "前往暮钟镇": "Visit Duskbell Town",
  "暮钟镇游戏首页，红日下牵手的两人和钟楼": "The game homepage, showing two people holding hands and a bell tower beneath a red sun",
  "暮钟镇": "Duskbell",
  "暮钟镇红日下，两人牵手站在钟楼前": "Two people hold hands in front of a bell tower under Duskbell Town's red sun",
  "Sichil · 创意开发者 | 个人作品集": "Sichil · Creative Developer | Portfolio",
  "Sichil 的个人作品集。探索雪夜小站、个人博客、弹弹堂对战和异世界恋爱模拟器，遇见代码里的浪漫与奇想。": "Sichil's creative portfolio: interactive websites, personal coding notes, and imaginative browser games.",
  "Sichil · 雪夜作品集": "Sichil · Snowy Night Portfolio",
  "系着红围巾的旅人在雪峰上遥望月亮": "A red-scarfed traveler looks toward the moon from a snowy mountain peak"
};
  const key="sichil-portfolio-language";
  const getParam=()=>new URLSearchParams(location.search).get("lang");
  let language="zh";
  try {
    const requested=getParam();
    const saved=localStorage.getItem(key);
    language=requested==="en"||requested==="zh"?requested:saved==="en"?"en":"zh";
    if(requested==="en"||requested==="zh")localStorage.setItem(key,language);
  }catch(_){if(getParam()==="en")language="en";}
  const t=value=>language==="en"?(english[value]??value):value;
  const textBindings=[],attrBindings=[],seenText=new WeakSet(),seenAttr=new WeakMap();
  const attributes=["aria-label","title","alt","aria-roledescription"];
  function renderText(entry){entry.node.nodeValue=entry.leading+t(entry.value)+entry.trailing;}
  function renderAttr(entry){entry.node.setAttribute(entry.name,t(entry.value));}
  function bind(root){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(seenText.has(node))continue;
      const raw=node.nodeValue||"",value=raw.trim();
      if(!Object.prototype.hasOwnProperty.call(english,value))continue;
      if(node.parentElement?.closest("script,style,noscript"))continue;
      const leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];
      const entry={node,value,leading,trailing};seenText.add(node);textBindings.push(entry);renderText(entry);
    }
    const nodes=[...(root.nodeType===Node.ELEMENT_NODE?[root]:[]),...root.querySelectorAll("*")];
    for(const el of nodes)for(const name of attributes){
      let set=seenAttr.get(el);if(set?.has(name))continue;
      const value=el.getAttribute(name);
      if(!value||!Object.prototype.hasOwnProperty.call(english,value))continue;
      if(!set){set=new Set();seenAttr.set(el,set);}set.add(name);
      const entry={node:el,name,value};attrBindings.push(entry);renderAttr(entry);
    }
  }
  function updateMeta(){
    document.documentElement.lang=language==="en"?"en":"zh-CN";
    document.title=t("Sichil · 创意开发者 | 个人作品集");
    for(const [selector,value] of [
      ['meta[name="description"]',"Sichil 的个人作品集。探索雪夜小站、个人博客、弹弹堂对战和异世界恋爱模拟器，遇见代码里的浪漫与奇想。"],
      ['meta[property="og:title"]',"Sichil · 雪夜作品集"],
      ['meta[property="og:description"]',"在代码与星光之间，构筑我的小小宇宙。"],
      ['meta[property="og:image:alt"]',"系着红围巾的旅人在雪峰上遥望月亮"]]){
      document.querySelector(selector)?.setAttribute("content",t(value));
    }
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content",language==="en"?"en_US":"zh_CN");
  }
  function updateButtons(){
    for(const button of document.querySelectorAll("[data-language-toggle]")){
      button.hidden=false;
      button.textContent=language==="en"?"中文":"EN";
      button.setAttribute("lang",language==="en"?"zh-CN":"en");
      button.title=language==="en"?"Switch to Chinese / 切换中文":"Switch to English / 切换英文";
      button.setAttribute("aria-label",language==="en"?"Switch to Chinese":"切换英文 / Switch to English");
    }
  }
  function setLanguage(value){
    language=value==="en"?"en":"zh";
    try{localStorage.setItem(key,language);}catch(_){}
    if(getParam()==="en"||getParam()==="zh"){
      const url=new URL(location.href);url.searchParams.set("lang",language);
      history.replaceState(history.state,"",url);
    }
    for(const item of textBindings)if(item.node.isConnected)renderText(item);
    for(const item of attrBindings)if(item.node.isConnected)renderAttr(item);
    updateMeta();updateButtons();
    document.dispatchEvent(new CustomEvent("portfolio:languagechange",{detail:{language}}));
  }
  window.portfolioI18n={t,bind,setLanguage,get language(){return language;},get en(){return language==="en";}};
  bind(document.body);updateMeta();updateButtons();
  document.querySelectorAll("[data-language-toggle]").forEach(button=>button.addEventListener("click",()=>setLanguage(language==="en"?"zh":"en")));
})();