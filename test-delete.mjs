import fetch from "node-fetch";

async function test() {
  const getRes = await fetch("http://localhost:3000/api/agent/threads");
  const threads = await getRes.json();
  console.log("Threads count:", threads.length);
  if (threads.length === 0) return;
  
  const id = threads[0].id;
  console.log("Attempting to delete thread:", id);
  
  const delRes = await fetch(`http://localhost:3000/api/agent/threads/${id}`, {
    method: "DELETE"
  });
  
  console.log("Status:", delRes.status);
  const text = await delRes.text();
  console.log("Body:", text);
}

test().catch(console.error);
