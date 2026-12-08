
function steam_get(path: string, params: any)
{
    const qs = new URLSearchParams(params).toString();
    return new Promise((resolve, reject) =>
    {
        const xhr = new XMLHttpRequest();
        const full_url = `https://steam.dappermonke.workers.dev/${path}?${qs}`;
        console.log(full_url);
        xhr.open("GET", full_url);
        xhr.onload = () => (xhr.status === 200 ? resolve(JSON.parse(xhr.responseText)) : reject(xhr));
        xhr.onerror = reject;
        xhr.send();
    });
}

//let xhr: XMLHttpRequest = new XMLHttpRequest();

function getInvJsonURL(userid64: string, apikey: string): string
{
    return `https://api.steampowered.com/IEconItems_440/GetPlayerItems/v0001/?key=${apikey}&steamid=${userid64}`;
}

function getUGCJsonURL(userid64: string, apikey: string, ugcid: number)
{
    return `https://api.steampowered.com/ISteamRemoteStorage/GetUGCFileDetails/v1/?key=${apikey}&appid=440&ugcid=${Math.trunc(ugcid).toString()}&steamid=${userid64}`;
}

function getHiVal(attributes: Object): number
{
    let t: keyof typeof attributes;
    for (t in attributes)
    {
        let attr: any = attributes[t];
        if (attr.defindex == 227)
            return attr.value
    }
    return NaN;
}

function getLoVal(attributes: Object): number
{
    let t: keyof typeof attributes;
    for (t in attributes)
    {
        let attr: any = attributes[t];
        if (attr.defindex == 152)
            return attr.value;
    }
    return NaN;
}

const out = document.getElementById("out")!;
let output: (str: string) => void = (str) => { out.innerHTML += str + "\n"; };

const ObjectorDefIndex: number = 474;
const FlairDefIndex: number = 619;
const PhotoBadgeDefIndex: number = 623;
const ClanPrideDefIndex: number = 624;

function get(userid64: string, /*apikey: string,*/ itemindex: string)
{
    let defindex: number = ObjectorDefIndex;
    switch (Number.parseInt(itemindex))
    {
        case 0: defindex = ObjectorDefIndex; break;
        case 1: defindex = FlairDefIndex; break;
        case 2: defindex = PhotoBadgeDefIndex; break;
        case 3: defindex = ClanPrideDefIndex; break;
    }

    _get(userid64, /*apikey,*/ defindex);
}

async function _get(userid64: string, /*apikey: string,*/ defindex: number)
{
    try
    {
        /*
        let invinfo: any;
        xhr.onreadystatechange = function ()
        {
            if (xhr.readyState == 4 && xhr.status == 200)
            {
                invinfo = JSON.parse(xhr.responseText);
            }
        }
        */

        //xhr.open("GET", getInvJsonURL(userid64, apikey), false);
        //xhr.send();
        let invinfo: any = await steam_get("IEconItems_440/GetPlayerItems/v0001/", { /*key: apikey,*/ steamid: userid64 });

        if (invinfo.toString() == "{}")
        {
            output("Error: Player's inventory is private");
            return;
        }

        var items = invinfo["result"]["items"];
        var ugcids = [];

        for (var t in items)
        {
            let item = items[t];
            if (Number.parseInt(item["defindex"]) == defindex)
            {
                let attr = item["attributes"];
                console.log(attr);
                try
                {
                    let hi = getHiVal(attr);
                    let lo = getLoVal(attr);
                    let ugcid = (BigInt(hi >>> 0) << 32n) | BigInt(lo >>> 0);
                    console.log(ugcid);
                    ugcids.push(ugcid);
                }
                catch
                {
                    output("no decal");
                }
            }
        }

        /*
        let ugcinfo: any;
        xhr.onreadystatechange = function ()
        {
            if (xhr.readyState == 4 && xhr.status == 200)
            {
                ugcinfo = JSON.parse(xhr.responseText);
            }
        }
        */

        if (ugcids.length == 0)
        {
            output("no items of this type found");
            return;
        }

        output(`<h3><b>Click to toggle blur</b></h3><h3>${ugcids.length} found</h3>\n`);

        //console.log(ugcids);
        for (var i in ugcids)
        {
            //xhr.open("GET", getUGCJsonURL(userid64, apikey, Number.parseInt(ugcid)), false);
            //xhr.send();
            let ugcid = ugcids[i];

            if (ugcid == 0n)
            {
                output("blank objector\n<hr>");
                continue;
            }

            let ugcinfo: any = await steam_get("ISteamRemoteStorage/GetUGCFileDetails/v1/", { /*key: apikey,*/ appid: 440, steamid: userid64, ugcid: ugcid.toString() });

            output(`<img class="blurred" onclick="this.classList.toggle('blurred')" src="${ugcinfo["data"]["url"]}">\n<hr>`);
        }
    }
    catch (error)
    {
        output("failed");
        console.error(error);
    }
}






const params = new Proxy(new URLSearchParams(window.location.search), {
    get: (searchParams, prop) =>
    {
        let property = prop.toString();
        return searchParams.get(property);
    },
    has: (searchParams, prop) =>
    {
        let property = prop.toString();
        return searchParams.has(property);
    }
});

const form = document.forms[0];

//alert("test");

//for (var id in params)
//    alert(id);

/*
if ("apiid" in params)
    (document.getElementById("apiid") as HTMLInputElement).value = params["apiid"] as string;
*/

if ("steamid" in params)
    form["steamid"].value = params["steamid"];//Number.parseInt(params["steamid"] as string);

if ("type" in params)
    form["type"].value = params["type"] as string;

const submit_button = document.getElementById("submit");

form.onsubmit = (ev) =>
{
    ev.preventDefault();

    out.innerHTML = "";

    let userid64 = form["steamid"].value;
    //let apiid = form["apiid"].value;
    let itemindex = form["type"].value;

    get(userid64, /*apiid,*/ itemindex);
}



//const STORAGE_KEY = 'STEAMAPIKEY';
//const input = document.getElementById('apiid');