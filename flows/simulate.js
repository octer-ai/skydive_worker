// One synthetic run per input. No flow context, network or real sends.
const events = msg.payload;
if (typeof events !== "string" || !/^[abxdfrt]{1,16}$/.test(events)) {
    node.status({fill:"red", shape:"ring", text:"Use 1–16 codes: abxdfrt"});
    return null;
}
let a = "pending";
let b = "pending";
let receipts = 0;
let unknown = 0;
const trace = [];
function record(action, outcome) {
    const queue = [Number(a === "pending"), Number(b === "pending")];
    trace.push({action, outcome, a, b, queue});
}
record("", "start");
for (const event of events) {
    let outcome;
    if (event === "x" || event === "t") {
        outcome = "blocked"; // wrong chat or unmentioned group context
    } else if (event === "d") {
        outcome = "duplicate"; // same message ID
    } else if (event === "r") {
        outcome = a === "recalled" ? "unchanged" : "removed";
        a = "recalled"; // recalling a request cannot retract a previous reply
    } else if ((event === "b" ? b : a) !== "pending") {
        outcome = "skip"; // guard in the simulated user interface
    } else if (event === "f") {
        unknown++;
        outcome = "timeout";
    } else {
        if (event === "a") {
            receipts++;
            a = "answered";
        } else {
            b = "answered";
        }
        outcome = "sent";
    }
    record(event, outcome);
}
// A later receipt cannot resolve a previous attempt without a shared key.
const route = unknown ? "verify" : receipts ? "confirmed" : "none";
const pending = trace[trace.length - 1].queue;
node.status({fill:unknown ? "yellow" : "blue",shape:"dot",
    text:events + "  A/B " + pending.join("/") + "  " + route});
msg.payload = {events, route, pending, groupReceipts:receipts,
    groupTimeouts:unknown, trace};
return msg;
