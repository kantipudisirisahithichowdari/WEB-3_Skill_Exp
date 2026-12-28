
import networkx as nx
import matplotlib.pyplot as plt
import random


# 1. Centralized Network (Star Topology)
def build_centralized(n):
    G = nx.star_graph(n - 1)
    return G


# 2. Decentralized Network (Clustered Hubs)
def build_decentralized(n, hub_count=4):
    G = nx.Graph()

    G.add_nodes_from(range(n))

    # Select hub nodes
    hubs = list(range(hub_count))

    # Connect the hubs in a ring
    for i in range(hub_count):
        G.add_edge(hubs[i], hubs[(i + 1) % hub_count])

    # Connect users to their respective hubs
    for node in range(hub_count, n):
        hub = hubs[(node - hub_count) % hub_count]
        G.add_edge(node, hub)

    return G


# 3. Distributed Network (Mesh Topology)
def build_distributed(n):
    G = nx.cycle_graph(n)

    # Add extra connections (shortcuts)
    random.seed(42)

    for _ in range(n):
        a = random.randrange(n)
        b = random.randrange(n)

        if a != b:
            G.add_edge(a, b)

    return G


# Find the most damaging single-node failure
def simulate_failure(G):
    best_survivors = 0
    failed_node = None

    for node in G.nodes():
        test_graph = G.copy()
        test_graph.remove_node(node)

        components = list(nx.connected_components(test_graph))
        largest_group = max(components, key=len) if components else set()

        if len(largest_group) > best_survivors:
            best_survivors = len(largest_group)
            failed_node = node

    return failed_node, best_survivors


# Draw and save network topology
def draw_network(G, title, filename):
    plt.figure(figsize=(7, 5))

    pos = nx.spring_layout(G, seed=42)

    nx.draw(
        G,
        pos,
        with_labels=True,
        node_color="skyblue",
        node_size=650,
        font_size=9,
        edge_color="gray"
    )

    plt.title(title)
    plt.savefig(filename)
    plt.show()


# Run experiment
def run_experiment(n, hub_count=4):

    print("\n================================")
    print("NETWORK SIZE:", n)
    print("================================")

    models = {
        "Centralized": build_centralized(n),
        "Decentralized": build_decentralized(n, hub_count),
        "Distributed": build_distributed(n)
    }

    for name, G in models.items():

        failed_node, survivors = simulate_failure(G)

        print("\nModel:", name)
        print("Total Nodes:", G.number_of_nodes())
        print("Total Links:", G.number_of_edges())
        print("Failed Node:", failed_node)
        print("Largest Connected Group:", survivors)

        draw_network(
            G,
            name + " Network - " + str(n) + " Nodes",
            name.lower() + "_" + str(n) + ".png"
        )


# Main program
if __name__ == "__main__":

    run_experiment(20, 4)
    run_experiment(50, 4)
    run_experiment(20, 2)
    run_experiment(20, 8)
