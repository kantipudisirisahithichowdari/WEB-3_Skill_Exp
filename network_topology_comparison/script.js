
function drawNode(x, y, label, type = "computer") {
    const color = type === "server" ? "#f59e0b" :
                  type === "hub" ? "#16a34a" : "#2563eb";

    return `
        <circle cx="${x}" cy="${y}" r="27"
                fill="${color}" stroke="#ffffff" stroke-width="3"/>
        <text x="${x}" y="${y + 45}" text-anchor="middle"
              font-size="14" fill="#1e293b">${label}</text>
    `;
}

function drawLine(x1, y1, x2, y2) {
    return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
              stroke="#64748b" stroke-width="3"/>
    `;
}

function getNetworkDiagram(type) {

    let lines = "";
    let nodes = "";

    if (type === "centralized") {

        const center = [400, 130];

        const computers = [
            [150, 60], [300, 40], [500, 40],
            [650, 60], [200, 250], [400, 260], [600, 250]
        ];

        computers.forEach(([x, y]) => {
            lines += drawLine(center[0], center[1], x, y);
            nodes += drawNode(x, y, "User");
        });

        nodes += drawNode(400, 130, "Server", "server");
    }

    else if (type === "decentralized") {

        const hubs = [
            [200, 120], [600, 120]
        ];

        lines += drawLine(200, 120, 600, 120);

        const users = [
            [100, 40, 0], [100, 220, 0],
            [300, 40, 0], [300, 220, 0],
            [500, 40, 1], [500, 220, 1],
            [700, 40, 1], [700, 220, 1]
        ];

        users.forEach(([x, y, hub]) => {
            lines += drawLine(
                hubs[hub][0], hubs[hub][1], x, y
            );
            nodes += drawNode(x, y, "User");
        });

        hubs.forEach(([x, y], i) => {
            nodes += drawNode(x, y, "Hub " + (i + 1), "hub");
        });
    }

    else if (type === "distributed") {

        const points = [
            [150, 70], [400, 40], [650, 70],
            [650, 230], [400, 260], [150, 230]
        ];

        for (let i = 0; i < points.length; i++) {

            const next = (i + 1) % points.length;

            lines += drawLine(
                points[i][0], points[i][1],
                points[next][0], points[next][1]
            );
        }

        lines += drawLine(150, 70, 650, 230);
        lines += drawLine(400, 40, 150, 230);
        lines += drawLine(400, 40, 650, 230);
        lines += drawLine(150, 70, 400, 260);

        points.forEach(([x, y], i) => {
            nodes += drawNode(x, y, "Node " + (i + 1));
        });
    }

    return `
        <svg viewBox="0 0 800 320"
             width="100%" role="img"
             aria-label="${type} network diagram">
            ${lines}
            ${nodes}
        </svg>
    `;
}

function selectNetwork(type) {

    const descriptions = {
        centralized: "One central server manages all connected computers.",
        decentralized: "Multiple hubs manage different groups of computers.",
        distributed: "Multiple interconnected nodes communicate through network links."
    };

    document.getElementById("networkArea").innerHTML = `
        <h2>${type.toUpperCase()} NETWORK</h2>
        <p>${descriptions[type]}</p>
        ${getNetworkDiagram(type)}
    `;

    document.getElementById("results").innerHTML = `
        <h2>Simulation Results</h2>
        <p>Selected Network: ${type.toUpperCase()}</p>
        <p>Network diagram displayed successfully.</p>
    `;
}
