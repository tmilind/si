---
title: "MCP is two years old. It started on your laptop and had to be reworked for the internet."
date: 2026-11-28
summary: A short history of the Model Context Protocol, the features it dropped on the way, and its plans for 2027.
draft: false
---

The Model Context Protocol (MCP) is two years old. It is an open standard that lets AI applications use outside tools and data, and Anthropic [released it on 25 November 2024](https://www.anthropic.com/news/model-context-protocol). Its first specification said applications should support local servers ["whenever possible"](https://modelcontextprotocol.io/specification/2024-11-05/basic/transports). A local server is a program that runs on the same computer as the AI application. By July 2026, MCP had been reworked for online services that serve many people at once. This post is a short history of how MCP got there, and a look at what is planned next.

The post covers the specification itself. It does not measure how widely applications have adopted it.

## Two years on one chart

The MCP specification has had five versions. Each one is called a revision and is [named by its date](https://modelcontextprotocol.io/specification/versioning): `2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25` and `2026-07-28`.

Figure 1 has one column for each revision and seven rows. Each row is a feature or a group of features. A solid bar means the feature was part of that revision. A lighter bar with a dashed outline means it was deprecated: still in the specification, but being phased out. Five of the seven rows change in the last column. The rest of this post tells the story behind the chart. It explains each name when the story reaches it.

![Chart with seven rows of features and five columns of specification revisions. Bars show which revisions contain each feature, and labels mark where a feature was deprecated, removed or moved to an extension.](/images/mcp-two-years-spec-changes/feature-lifespans.png)

*Figure 1. Each row is a feature or a group of features. Five of the seven rows changed in revision 2026-07-28.*

## 2024: MCP starts on your own computer

MCP has two sides. The **client** is the part of an AI application that asks for things. The **server** is a program that offers tools or data.

The [first revision](https://modelcontextprotocol.io/specification/2024-11-05) said applications should support local servers. With a local server, the application [starts the server program itself and exchanges messages with it directly](https://modelcontextprotocol.io/specification/2024-11-05/basic/transports).

Every connection opened with a [handshake](https://modelcontextprotocol.io/specification/2024-11-05/basic/lifecycle). A handshake is a first exchange in which each side says which revision it speaks and what it can do. The request that starts it is named `initialize`. Both sides then kept that information for as long as the connection stayed open.

The first revision listed "Stateful connections" as a basic property of the protocol. In a stateful connection, each side remembers what was said earlier. The revision defined no way to control who may use a server. It said that authentication and authorization were ["not currently part of the core MCP specification"](https://modelcontextprotocol.io/specification/2024-11-05/basic), and left them to each application.

My reading: these choices suit one user, one program and one machine.

## Early 2025: servers move to the internet

As MCP spread, developers [wanted servers that ran as online services](https://blog.modelcontextprotocol.io/posts/2025-12-19-mcp-transport-future/). The first revision had a second design, in which one server could serve many clients over the web. Later revisions call it HTTP+SSE. The [proposal to replace HTTP+SSE](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/206) listed its limits. One was that the server had to keep a long-lived connection open and highly available.

Revision [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26/changelog) made two changes for online servers:

- It replaced HTTP+SSE with a new way to carry messages over the web, called Streamable HTTP. A server no longer had to keep a long-lived connection open.
- It added authorization rules based on OAuth. Authorization decides who may use a server. OAuth is the standard that lets an application get limited access to a service for you, with your consent. One part of [those rules](https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization), Dynamic Client Registration, let an application register itself with a server automatically.

The new design still began with the handshake. A server could also group a client's requests into a session, which began with that first exchange. The server gave the client a [session ID](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports), and the client sent it with every later request. A server could also send its replies as a stream. If the stream broke, the client could resume it, when the server supported that. The chart calls this stream resumption.

The same revision added batching, which puts several messages in one request. MCP messages use a format called JSON-RPC, so the chart calls it JSON-RPC batching.

## 2025: sessions become a problem for online servers

The next revision, [2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18/changelog), removed batching, the feature that put several messages in one request. It had lasted one revision. The [proposal to remove it](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/416) said its author had seen no compelling use for it.

Sessions were a harder problem. An online service usually runs as many copies of the same program. A load balancer spreads incoming requests across the copies.

If one copy remembers a client's session, every later request from that client has to reach the same copy. The alternative is storage that all the copies share.

A proposal titled ["Make MCP Stateless"](https://modelcontextprotocol.io/seps/2575-stateless-mcp), dated June 2025, called for servers to handle each request on its own.

On 9 December 2025, Anthropic [donated MCP to the Agentic AI Foundation](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/), which is part of the Linux Foundation. The people who decide what goes into the specification stayed the same. This post calls them the maintainers.

Later that month, the maintainers who work on how MCP carries messages [described what early adopters had run into](https://blog.modelcontextprotocol.io/posts/2025-12-19-mcp-transport-future/) "as enterprise deployments scale to millions of daily requests". Stateful connections pushed services to pin each client to one copy of a server. And developers of even simple tools were often required to manage storage, to support an exchange with more than one step.

## 2026: every request stands on its own

Revision [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) removed the handshake and the session. The maintainers call it ["the largest revision of the protocol since its launch"](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/).

Each request now carries its protocol version and what the client can do. The handshake used to set those up. Any copy of a server can answer any request. In the maintainers' words, an online MCP server ["is now no different from any other HTTP workload"](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/). It can run like any other web service.

Figure 2 shows what changed for two requests in a row. At the top, copy 1 remembers the session, so the next request has to go back to copy 1. At the bottom, copy 2 handles one request and copy 1 handles the next.

![Two sequence diagrams of a client, a load balancer and two copies of a server. Top: the client sends initialize, copy 1 returns a session ID, and the next request must go to copy 1. Bottom: each request carries its version and capabilities, and the load balancer sends one to copy 2 and the next to copy 1.](/images/mcp-two-years-spec-changes/stateful-vs-stateless.png)

*Figure 2. When a server assigned a session ID, later requests had to reach the copy that held the session, unless the copies shared storage. In revision 2026-07-28, any copy can answer any request.*

The change has a price. The [release post](https://blog.modelcontextprotocol.io/posts/2026-07-28/) says there is "some migration cost, especially for developers that did depend on session identifiers".

The same revision also changed which features belong in the main specification:

- **Tasks**, a way to run long jobs, joined the specification in revision [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/changelog) as an experimental feature. Tasks are now an extension: an optional part that a client and a server can each choose to support. The [proposal for the move](https://modelcontextprotocol.io/seps/2663-tasks-extension) says an extension gives the design time to change before it settles.
- **Sampling, Roots and Logging** date from the first revision. Sampling lets a server borrow the application's AI model. Roots tell a server which folders and files the user is working in. Logging sends a server's log messages to the application. All three are now [deprecated](https://modelcontextprotocol.io/specification/2026-07-28/deprecated). They still work for now, but the maintainers plan to remove them.
- **Dynamic Client Registration** is deprecated too. A newer method replaces it.

A new rule gives notice of removals. A deprecated feature normally stays in the specification for at least 12 months.

## What comes next

The maintainers have moved to a regular schedule: one revision every six months. They are [targeting 30 March 2027](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/) for the next one.

In August 2026 they published a [roadmap](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/) of priority areas. Proposals in those areas get reviewed first. The roadmap says it ["reflects current thinking rather than firm commitments"](https://modelcontextprotocol.io/development/roadmap). Four of its themes:

- **One way to carry messages.** Local and online servers carry messages in different ways today. The plan is one design for both.
- **Identity for agents.** Authorization today assumes "a person approving access in a browser". More of the callers are now agents: AI programs that act for a user who is not present. The roadmap wants a standard way for a server to recognize an agent's own identity.
- **Large sets of tools.** With a server that has a hundred tools, the AI model has to take in the whole list before the user has asked anything. The plan is to let a server reveal its tools step by step.
- **Work that outlasts one request.** Some jobs run for minutes. The roadmap expects Tasks to move back into the main specification once the extension is stable. A separate extension, [Events](https://modelcontextprotocol.io/extensions/events/overview), lets a client subscribe to things that happen in other systems, such as a new email. An agent can then react even when no user is present. Events [reached beta in November 2026](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/).
