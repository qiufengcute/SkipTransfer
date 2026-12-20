import { addProtocol } from './tools.js';

function runElementCommand(tabId, selector, selectorDataCommand) {
    return new Promise((resolve) => {
        chrome.scripting
            .executeScript({
                target: { tabId: tabId },
                world: 'MAIN',
                func: (selector, selectorDataCommand) => {
                    const data = document.querySelectorAll(selector);
                    let result = null
                    let isJumpInit = false;

                    if (!selectorDataCommand) return {
                        ok: false,
                        msg: 'Element command must have data command.'
                    };
                    if (selectorDataCommand.toUpperCase() === '[HTML]') {
                        result = data[0]?.innerHTML;
                    } else if (selectorDataCommand.toUpperCase().startsWith('[JUMPINIT|')) {
                        isJumpInit = true;
                        const initParamGroups = selectorDataCommand.substring('[JUMPINIT|'.length, selectorDataCommand.length - 1).split('|');
                        const gotoParam = initParamGroups[0];
                        const specialId = initParamGroups[1];

                        data.forEach((e) => {
                            let gotoUrl = null;
                            if (gotoParam.toUpperCase() === '[HTML]') {
                                gotoUrl = e.innerHTML.trim();
                            } else {
                                gotoUrl = e.getAttribute(gotoParam).trim();
                            }

                            if (gotoUrl) {
                                const finalUrl = (gotoUrl.startsWith("http://") || gotoUrl.startsWith("https://"))
                                    ? gotoUrl
                                    : "https://" + gotoUrl;
                                e.addEventListener('click', (event) => {
                                    event.preventDefault();
                                    if (specialId === 'Anime') { // Anime 字幕论坛
                                        window.hideMenu("fwin_dialog", "dialog");
                                    }
                                    window.open(finalUrl, '_blank');
                                })
                            }
                        })
                    } else {
                        result = data[0] ? data[0].getAttribute(selectorDataCommand) : null;
                    }

                    return {
                        ok: true,
                        result: result,
                        isJumpInit: isJumpInit
                    }
                },
                args: [selector, selectorDataCommand]
            })
            .then((results) => {  
                if (chrome.runtime.lastError) {  
                    resolve({ ok: false, msg: chrome.runtime.lastError.message });  
                    return;  
                }  
                resolve(results?.[0]?.result ?? { ok: false, msg: 'executeScript returned no result' });  
            })  
            .catch((e) => resolve({ ok: false, msg: String(e) }));
    });
}

export class DSLParseError extends Error {
    constructor(message) {
        super(message);
        
        this.name = 'DSLParseError'
        
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export async function parse(text, url, tabId) {
    if (!text.startsWith('[') || !text.endsWith(']')) return undefined;
    if (text.length > 1000) throw new DSLParseError('DSL too long');

    // [Element(Query 选择器)] [Arg(名称)] [UrlArg()]  // Selector command / <Name> command
    // .属性名 .[HTML] .[JumpInit|属性名/[HTML]]       // Data command
    // => BASE64                                     // Last command
    const match = text.trim().match(/^\[\s*(.*?)\s*\(\s*(.*?)\s*\)\s*\.?\s*?(\s*.*?\s*)(?:\s*=>\s*(.*?))?\s*\]$/);
    if (!match) throw new DSLParseError('Syntax analysis faild.');
    const selectorCommand = match[1].trim().toUpperCase();
    const selectorText = match[2].trim();
    const selectorDataCommand = (match[3] || '').trim();
    const base64 = match[4];
    let isJumpInit = false;
    let data = null;

    if (selectorCommand === 'ELEMENT') {
        if (!selectorDataCommand) throw new DSLParseError('Element command must have data command.');
        data = await runElementCommand(tabId, selectorText, selectorDataCommand);
        if (!data.ok) throw new DSLParseError(data.msg);
        isJumpInit = data.isJumpInit;
        data = data.result;
        console.log('[DSLParser] Element command run done, result: ', data);
    } else if (selectorCommand === 'ARG') {
        if (selectorDataCommand) throw new DSLParseError('Arg command cannot have data command.');
        const urlParams = new URL(addProtocol(url)).searchParams;
        if (selectorText === '') data = [...urlParams.keys()][0];
        else data = urlParams.get(selectorText);
        console.log('[DSLParser] Arg command run done, result: ', data);
    } else if (selectorCommand === 'URLARG') {
        if (selectorDataCommand) throw new DSLParseError('UrlArg command cannot have data command.');
        const paths = new URL(addProtocol(url)).pathname.split('/');
        data = (paths[paths.length - 1] === '') ? paths[paths.length - 2] : paths[paths.length - 1];
        console.log('[DSLParser] UrlArg command run done, result: ', data);
    } else throw new DSLParseError('Selector command unknown');

    if (!data || isJumpInit) return null;

    if (base64) {  
        const base64Command = base64.trim().toUpperCase();  
        if (base64Command !== 'BASE64') throw new DSLParseError('Last command only support BASE64');  
        try {
            const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
            const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
            const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
            data = new TextDecoder('utf-8').decode(bytes);
            console.log('[DSLParser] BASE64 command run done, result: ', data);  
        } catch {  
            throw new DSLParseError('Last command error on running: data is not a BASE64 string');  
        }  
    }

    return data || null;
}