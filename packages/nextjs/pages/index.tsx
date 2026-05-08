import { useMemo, useState } from "react";
import { BrowserProvider, Contract } from "ethers";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TODO_CONTRACT_ADDRESS || "";

const CONTRACT_ABI = [
  "function getTaskCount() view returns (uint256)",
  "function getTask(uint256 id) view returns (tuple(uint256 id,string text,bool done,address owner))",
  "function addTask(string text)",
  "function markDone(uint256 id)",
  "event TaskAdded(uint256 indexed id, address indexed owner, string text)",
  "event TaskMarkedDone(uint256 indexed id, address indexed owner)"
];

type Task = {
  id: bigint;
  text: string;
  done: boolean;
  owner: string;
};

export default function HomePage() {
  const [wallet, setWallet] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [status, setStatus] = useState("Disconnected");
  const canUseContract = useMemo(() => CONTRACT_ADDRESS.length > 0, []);

  async function connectWallet() {
    if (!(window as any).ethereum) {
      setStatus("MetaMask not found");
      return;
    }
    const provider = new BrowserProvider((window as any).ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setWallet(accounts[0]);
    setStatus("Wallet connected");
  }

  async function getContract(withSigner = false) {
    const provider = new BrowserProvider((window as any).ethereum);
    const signer = withSigner ? await provider.getSigner() : undefined;
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer || provider);
  }

  async function loadTasks() {
    if (!canUseContract) {
      setStatus("Set NEXT_PUBLIC_TODO_CONTRACT_ADDRESS first");
      return;
    }
    try {
      setStatus("Loading tasks...");
      const contract = await getContract(false);
      const count: bigint = await contract.getTaskCount();
      const loaded: Task[] = [];
      for (let i = 0n; i < count; i++) {
        const task = await contract.getTask(i);
        loaded.push({
          id: task.id,
          text: task.text,
          done: task.done,
          owner: task.owner
        });
      }
      setTasks(loaded);
      setStatus("Tasks loaded");
    } catch (error: any) {
      setStatus(`Load error: ${error?.shortMessage || error?.message}`);
    }
  }

  async function addTask() {
    if (!taskInput.trim()) return;
    try {
      setStatus("Sending add transaction...");
      const contract = await getContract(true);
      const tx = await contract.addTask(taskInput.trim());
      setStatus("Transaction pending...");
      await tx.wait();
      setTaskInput("");
      setStatus("Task added successfully");
      await loadTasks();
    } catch (error: any) {
      setStatus(`Add failed: ${error?.shortMessage || error?.message}`);
    }
  }

  async function markDone(id: bigint) {
    try {
      setStatus("Sending mark done transaction...");
      const contract = await getContract(true);
      const tx = await contract.markDone(id);
      setStatus("Transaction pending...");
      await tx.wait();
      setStatus("Task marked as done");
      await loadTasks();
    } catch (error: any) {
      setStatus(`Mark failed: ${error?.shortMessage || error?.message}`);
    }
  }

  return (
    <main style={{ margin: "2rem auto", maxWidth: "760px", fontFamily: "Arial, sans-serif" }}>
      <h1>Todo DApp (Blockchain Final Project)</h1>
      <p><strong>Contract:</strong> {CONTRACT_ADDRESS || "not set"}</p>
      <p><strong>Wallet:</strong> {wallet || "not connected"}</p>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button onClick={connectWallet}>Connect MetaMask</button>
        <button onClick={loadTasks}>Load Tasks</button>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <input
          value={taskInput}
          onChange={e => setTaskInput(e.target.value)}
          placeholder="Enter new task"
          style={{ flex: 1 }}
        />
        <button onClick={addTask}>Add Task</button>
      </div>

      <p><strong>Status:</strong> {status}</p>

      <h2>Tasks</h2>
      {tasks.length === 0 ? (
        <p>No tasks yet</p>
      ) : (
        <ul style={{ padding: 0, listStyle: "none" }}>
          {tasks.map(task => (
            <li key={task.id.toString()} style={{ border: "1px solid #ddd", padding: "0.75rem", marginBottom: "0.5rem" }}>
              <p><strong>#{task.id.toString()}</strong> {task.text}</p>
              <p>Done: {task.done ? "Yes" : "No"}</p>
              <p>Owner: {task.owner}</p>
              {!task.done && <button onClick={() => markDone(task.id)}>Mark Done</button>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
