
# ws_server.py
import asyncio
import websockets
import json
import traceback

clients = set()

async def handler(ws):
    clients.add(ws)
    print("🔗 Client connected (total: {})".format(len(clients)))
    try:
        async for message in ws:
            # message expected to be a JSON string
            print("📩 Received from client:", message)
            # broadcast to all connected clients
            sent_count = 0
            for c in clients.copy():
                try:
                    await c.send(message)
                    sent_count += 1
                except Exception as e:
                    print("⚠️ Error sending to client:", e)
            print(f"✅ Broadcast to {sent_count} client(s)")
    except websockets.exceptions.ConnectionClosed:
        print("⚠️ Client disconnected")
    except Exception as e:
        print("❌ Handler error:", e)
        traceback.print_exc()
    finally:
        clients.discard(ws)
        print("🔌 Client removed (total: {})".format(len(clients)))

async def main():
    host = "127.0.0.1"
    port = 8765
    print(f"🌐 WebSocket server running at ws://{host}:{port}")
    async with websockets.serve(handler, host, port):
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    asyncio.run(main())


