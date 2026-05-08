// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TodoDapp {
    struct Task {
        uint256 id;
        string text;
        bool done;
        address owner;
    }

    uint256 public nextId;
    mapping(uint256 => Task) private tasks;

    event TaskAdded(uint256 indexed id, address indexed owner, string text);
    event TaskMarkedDone(uint256 indexed id, address indexed owner);

    function addTask(string calldata text) external {
        require(bytes(text).length > 0, "Empty task");

        tasks[nextId] = Task({
            id: nextId,
            text: text,
            done: false,
            owner: msg.sender
        });

        emit TaskAdded(nextId, msg.sender, text);
        nextId++;
    }

    function markDone(uint256 id) external {
        Task storage task = tasks[id];
        require(task.owner != address(0), "Task not found");
        require(task.owner == msg.sender, "Not task owner");
        require(!task.done, "Already done");

        task.done = true;
        emit TaskMarkedDone(id, msg.sender);
    }

    function getTask(uint256 id) external view returns (Task memory) {
        Task memory task = tasks[id];
        require(task.owner != address(0), "Task not found");
        return task;
    }

    function getTaskCount() external view returns (uint256) {
        return nextId;
    }
}
