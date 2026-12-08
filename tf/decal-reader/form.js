import { get } from './main.js';
const params = new Proxy(new URLSearchParams(window.location.search), {
    get: (searchParams, prop) => {
        let property = prop.toString();
        return searchParams.get(property);
    },
});
const form = document.forms[0];
//alert("test");
if ("apiid" in params)
    document.getElementById("apiid").value = params.get("apiid");
if ("steamid" in params) {
    let value = params.get("steamid");
    if (value != null)
        form["steamid"].value = Number.parseInt(value);
}
if ("type" in params)
    form["type"].value = params.get("type");
const submit_button = document.getElementById("submit");
form.onsubmit = (ev) => {
    ev.preventDefault();
    let userid64 = form["steamid"].value;
    let apiid = form["apiid"].value;
    let itemindex = form["type"].value;
    get(userid64, apiid, itemindex);
};
