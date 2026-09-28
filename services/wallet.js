// tappay/services/wallet.js
import { api } from "./api";
import { meApi } from "./auth";

/**
 * Get current wallet balance
 * returns: { balance: number }
 */
export async function getWalletBalance() {
  const res = await api.get("/api/wallet/balance");
  return res.data; // { balance }
}

/**
 * ADD CASH (fund wallet)
 * body: { amount:number, note?:string }
 * returns: { message, newBalance? }
 */
export async function fundWallet({ amount, note, pin, bankId }) {
  const res = await api.post("/api/wallet/fund", {
    amount,
    note,
    pin,
    bankId,
  });

  return res.data;
}

/**
 * CASH OUT (withdraw)
 * body: { amount:number, note?:string, pin?:string }
 * returns: { message, newBalance? }
 */
export async function withdraw({ amount, note, pin }) {
  const res = await api.post("/api/wallet/withdraw", { amount, note, pin });
  return res.data;
}

/**
 * Get current user (from auth service)
 * We rely on this to know: requirePin / hasPin (or pinSet)
 */
export async function getMe() {
  return meApi(); // should return something like { id, email, requirePin, hasPin, ... }
}

/**
 * Normalize a single transaction relative to the current user id.
 */
/** 
function normalizeTx(tx, myId) {
  const rawType = String(
    tx.transactionType ??
      tx.txnType ??
      tx.flow ??
      tx.direction ??
      tx.kind ??
      tx.type ??
      ""
  ).toLowerCase();

  const status = String(tx.status ?? "success");

  const fromId =
    tx.fromUserId ??
    tx.from_id ??
    tx.from ??
    tx.senderId ??
    tx.sourceUserId ??
    tx.debitedBy ??
    null;

  const toId =
    tx.toUserId ??
    tx.to_id ??
    tx.to ??
    tx.receiverId ??
    tx.targetUserId ??
    tx.creditedTo ??
    null;

  const desc = String(
    tx.description ?? tx.title ?? tx.note ?? tx.counterparty ?? ""
  ).toLowerCase();

  const baseAmount =
    Math.abs(
      Number(tx.amount ?? tx.value ?? tx.total ?? tx.amountNaira ?? 0)
    ) || 0;

  const looksCashOut =
    /cash\s*out|withdraw|debit|bank\s*withdraw|atm/i.test(desc) ||
    /cash\s*out|withdraw|debit|bank\s*withdraw|atm/i.test(rawType);

  const looksIncoming =
    /transfer\s*from|received\s*from|funded|deposit|credit/i.test(desc) ||
    /credit|received|inbound|deposit|fund/i.test(rawType);

  let direction = "received";
  if (fromId != null && String(fromId) === String(myId)) direction = "sent";
  else if (toId != null && String(toId) === String(myId))
    direction = "received";
  else if (looksCashOut) direction = "sent";
  else if (looksIncoming) direction = "received";
  else if (/debit|sent|outbound|payout|pay/i.test(rawType)) direction = "sent";
  else if (/credit|received|inbound|deposit|fund/i.test(rawType))
    direction = "received";

  const failed = status.toLowerCase() === "failed";
  const amountSigned = failed
    ? 0
    : direction === "sent"
    ? -baseAmount
    : baseAmount;

  const isFund =
    rawType === "fund" ||
    /manual wallet funding|fund(ed)?/i.test(String(tx.description || ""));

  const niceName =
    tx.counterpartyName ??
    tx.name ??
    tx.toName ??
    tx.fromName ??
    (isFund
      ? "You added cash"
      : direction === "sent"
      ? "You sent money"
      : "You received money");

  return {
    id:
      tx.id ??
      tx._id ??
      tx.reference ??
      `${tx.createdAt ?? tx.date}-${baseAmount}`,
    createdAt: tx.createdAt ?? tx.date ?? new Date().toISOString(),
    name: niceName,
    subtitle:
      tx.note ??
      tx.description ??
      `${direction === "sent" ? "Sent" : "Received"} · ${new Date(
        tx.createdAt ?? tx.date ?? Date.now()
      ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    status,
    direction, // "sent" | "received"
    amount: baseAmount,
    amountSigned,
    raw: tx,
  };
}
 */

function normalizeTx(tx, myId) {
  const rawType = String(
    tx.transactionType ??
      tx.txnType ??
      tx.flow ??
      tx.direction ??
      tx.kind ??
      tx.type ??
      "",
  ).toLowerCase();

  const status = String(tx.status ?? "success");
  const statusLower = status.toLowerCase();

  const fromId =
    tx.fromUserId ??
    tx.from_id ??
    tx.from ??
    tx.senderId ??
    tx.sourceUserId ??
    tx.debitedBy ??
    null;

  const toId =
    tx.toUserId ??
    tx.to_id ??
    tx.to ??
    tx.receiverId ??
    tx.targetUserId ??
    tx.creditedTo ??
    null;

  const desc = String(
    tx.description ?? tx.title ?? tx.note ?? tx.counterparty ?? "",
  ).toLowerCase();

  const baseAmount =
    Math.abs(
      Number(tx.amount ?? tx.value ?? tx.total ?? tx.amountNaira ?? 0),
    ) || 0;

  const looksCashOut =
    /cash\s*out|withdraw|debit|bank\s*withdraw|atm/i.test(desc) ||
    /cash\s*out|withdraw|debit|bank\s*withdraw|atm/i.test(rawType);

  const looksIncoming =
    /transfer\s*from|received\s*from|funded|deposit|credit/i.test(desc) ||
    /credit|received|inbound|deposit|fund/i.test(rawType);

  let direction = "received";

  // ✅ FORCE FUND to always be received
  if (rawType === "fund") {
    direction = "received";
  } else if (fromId != null && String(fromId) === String(myId)) {
    direction = "sent";
  } else if (toId != null && String(toId) === String(myId)) {
    direction = "received";
  } else if (looksCashOut) {
    direction = "sent";
  } else if (looksIncoming) {
    direction = "received";
  } else if (/debit|sent|outbound|payout|pay/i.test(rawType)) {
    direction = "sent";
  } else if (/credit|received|inbound|deposit|fund/i.test(rawType)) {
    direction = "received";
  }

  const amountSigned = direction === "sent" ? -baseAmount : baseAmount;

  const isFund =
    rawType === "fund" ||
    /manual wallet funding|fund(ed)?/i.test(String(tx.description || ""));

  const niceName =
    tx.counterpartyName ??
    tx.name ??
    tx.toName ??
    tx.fromName ??
    (isFund
      ? "You added cash"
      : direction === "sent"
        ? "You sent money"
        : "You received money");

  const senderEmail = tx.senderEmailSnapshot ?? tx.sender?.email ?? null;
  const senderHandle = tx.senderHandleSnapshot ?? tx.sender?.handle ?? null;
  const receiverEmail = tx.receiverEmailSnapshot ?? tx.receiver?.email ?? null;
  const receiverHandle =
    tx.receiverHandleSnapshot ?? tx.receiver?.handle ?? null;

  const rawWithParties = {
    ...tx,
    sender: { ...tx.sender, email: senderEmail, handle: senderHandle },
    receiver: { ...tx.receiver, email: receiverEmail, handle: receiverHandle },
  };

  return {
    id:
      tx.id ??
      tx._id ??
      tx.reference ??
      `${tx.createdAt ?? tx.date}-${baseAmount}`,
    createdAt: tx.createdAt ?? tx.date ?? new Date().toISOString(),
    name: niceName,
    subtitle:
      tx.note ??
      tx.description ??
      `${direction === "sent" ? "Sent" : "Received"} · ${new Date(
        tx.createdAt ?? tx.date ?? Date.now(),
      ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    status,
    direction,
    amount: baseAmount,
    amountSigned,
    raw: rawWithParties,
    failed: statusLower === "failed",
  };
}

/**
 * Fetch history and map each tx with direction & signed amount.
 * returns: Array<NormalizedTx>
 */

export async function getHistoryNormalized(page = 1) {
  const me = await meApi();
  const res = await api.get(`/api/wallet/history?page=${page}`);
  const list = res.data?.transactions ?? res.data ?? [];

  console.log("FIRST TX:", JSON.stringify(list[0], null, 2));
  //console.log("RAW TRANSACTIONS:", list);

  const normalized = list.map(function (tx) {
    return normalizeTx(tx, me.id);
  });

  //console.log("NORMALIZED:", normalized); // 👈 ADD THIS

  return normalized
    .filter(function (tx) {
      return tx && String(tx.status || "").toLowerCase() !== "failed";
    })
    .sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
}
