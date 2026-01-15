import { useState, useEffect } from "react";
import { VideoFeed } from "@/app/components/VideoFeed";
import { LaneDetailPanel } from "@/app/components/LaneDetailPanel";
import { EmergencyPanel } from "@/app/components/EmergencyPanel";
import { BottomStatusBar } from "@/app/components/BottomStatusBar";
import { StatusFooter } from "@/app/components/StatusFooter";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";

type LaneData = {
  name: string;
  direction: "north" | "south" | "east" | "west";
  status: "red" | "yellow" | "green";
  vehicleCount: number;
  waitTime: number;
  hasEmergency: boolean;
  emergencyDetection: {
    ambulance: boolean;
    fireTruck: boolean;
    siren: boolean;
  };
};

export default function App() {
  const [activeTab, setActiveTab] = useState("north");
  const [scenario, setScenario] = useState<
    "normal" | "single-emergency" | "all-lanes" | "mixed"
  >("normal");
  const [connectionStatus, setConnectionStatus] = useState<
    "connected" | "disconnected" | "unstable"
  >("connected");

  // Lane data state
  const [lanes, setLanes] = useState<Record<string, LaneData>>({
    north: {
      name: "North Bound",
      direction: "north",
      status: "green",
      vehicleCount: 8,
      waitTime: 0,
      hasEmergency: false,
      emergencyDetection: { ambulance: false, fireTruck: false, siren: false },
    },
    south: {
      name: "South Bound",
      direction: "south",
      status: "red",
      vehicleCount: 12,
      waitTime: 45,
      hasEmergency: false,
      emergencyDetection: { ambulance: false, fireTruck: false, siren: false },
    },
    east: {
      name: "East Bound",
      direction: "east",
      status: "red",
      vehicleCount: 15,
      waitTime: 38,
      hasEmergency: false,
      emergencyDetection: { ambulance: false, fireTruck: false, siren: false },
    },
    west: {
      name: "West Bound",
      direction: "west",
      status: "red",
      vehicleCount: 6,
      waitTime: 52,
      hasEmergency: false,
      emergencyDetection: { ambulance: false, fireTruck: false, siren: false },
    },
  });

  // System status
  const systemStatus = {
    systemHealth: "online" as const,
    edgeGateway: "connected" as const,
    camerasActive: 4,
    camerasTotal: 4,
    microphone: "active" as const,
    cloudSync: "active" as const,
  };

  // Emergency state
  const getEmergencyState = () => {
    switch (scenario) {
      case "single-emergency":
        return {
          isActive: true,
          activeLane: "North Bound",
          reason: "Ambulance detected",
          allLanesConflict: false,
        };

      case "all-lanes":
        return {
          isActive: true,
          allLanesConflict: true,
          conflictLanes: [
            {
              lane: "North Bound",
              vehicles: [
                { type: "ambulance" as const, detected: true },
                { type: "firetruck" as const, detected: false },
                { type: "police" as const, detected: false },
              ],
            },
            {
              lane: "South Bound",
              vehicles: [
                { type: "ambulance" as const, detected: false },
                { type: "firetruck" as const, detected: true },
                { type: "police" as const, detected: false },
              ],
            },
            {
              lane: "East Bound",
              vehicles: [
                { type: "ambulance" as const, detected: false },
                { type: "firetruck" as const, detected: false },
                { type: "police" as const, detected: true },
              ],
            },
            {
              lane: "West Bound",
              vehicles: [
                { type: "ambulance" as const, detected: true },
                { type: "firetruck" as const, detected: false },
                { type: "police" as const, detected: false },
              ],
            },
          ],
          resolution:
            "Priority Cycling Mode Active - Sequential clearance based on detection time",
        };

      case "mixed":
        return {
          isActive: true,
          allLanesConflict: false,
          conflictLanes: [
            {
              lane: "North Bound",
              vehicles: [
                { type: "ambulance" as const, detected: true },
                { type: "firetruck" as const, detected: false },
                { type: "police" as const, detected: false },
              ],
            },
            {
              lane: "East Bound",
              vehicles: [
                { type: "ambulance" as const, detected: false },
                { type: "firetruck" as const, detected: true },
                { type: "police" as const, detected: false },
              ],
            },
          ],
          resolution:
            "Greenwave assigned based on emergency priority and arrival time",
          timeline: [
            { lane: "North Bound", order: 1, status: "active" as const },
            { lane: "East Bound", order: 2, status: "queued" as const },
          ],
        };

      default:
        return { isActive: false };
    }
  };

  // INTEGRATION POINT 1: Fetch initial status from REST API
  useEffect(() => {
    const fetchInitialStatus = async () => {
      try {
        const response = await fetch("http://localhost:8000/status");
        const data = await response.json();

        if (data.lanes) {
          setLanes({
            north: {
              name: "North Bound",
              direction: "north",
              status: data.lanes.north.status,
              vehicleCount: data.lanes.north.vehicleCount,
              waitTime: data.lanes.north.waitTime,
              hasEmergency: data.lanes.north.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.north.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            south: {
              name: "South Bound",
              direction: "south",
              status: data.lanes.south.status,
              vehicleCount: data.lanes.south.vehicleCount,
              waitTime: data.lanes.south.waitTime,
              hasEmergency: data.lanes.south.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.south.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            east: {
              name: "East Bound",
              direction: "east",
              status: data.lanes.east.status,
              vehicleCount: data.lanes.east.vehicleCount,
              waitTime: data.lanes.east.waitTime,
              hasEmergency: data.lanes.east.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.east.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            west: {
              name: "West Bound",
              direction: "west",
              status: data.lanes.west.status,
              vehicleCount: data.lanes.west.vehicleCount,
              waitTime: data.lanes.west.waitTime,
              hasEmergency: data.lanes.west.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.west.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
          });
        }
      } catch (error) {
        console.error("Failed to fetch initial status:", error);
      }
    };

    fetchInitialStatus();
  }, []);

  // INTEGRATION POINT 2: Establish WebSocket connection for real-time updates
  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket("ws://localhost:8000/ws");

      ws.onopen = () => {
        console.log("WebSocket connected");
        setConnectionStatus("connected");
      };

      // INTEGRATION POINT 3: Handle real-time data updates from WebSocket
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.lanes) {
          setLanes({
            north: {
              name: "North Bound",
              direction: "north",
              status: data.lanes.north.status,
              vehicleCount: data.lanes.north.vehicleCount,
              waitTime: data.lanes.north.waitTime,
              hasEmergency: data.lanes.north.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.north.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            south: {
              name: "South Bound",
              direction: "south",
              status: data.lanes.south.status,
              vehicleCount: data.lanes.south.vehicleCount,
              waitTime: data.lanes.south.waitTime,
              hasEmergency: data.lanes.south.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.south.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            east: {
              name: "East Bound",
              direction: "east",
              status: data.lanes.east.status,
              vehicleCount: data.lanes.east.vehicleCount,
              waitTime: data.lanes.east.waitTime,
              hasEmergency: data.lanes.east.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.east.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
            west: {
              name: "West Bound",
              direction: "west",
              status: data.lanes.west.status,
              vehicleCount: data.lanes.west.vehicleCount,
              waitTime: data.lanes.west.waitTime,
              hasEmergency: data.lanes.west.hasEmergency,
              emergencyDetection: {
                ambulance: data.lanes.west.ambulance,
                fireTruck: false,
                siren: false,
              },
            },
          });
        }
      };

      ws.onerror = () => {
        console.error("WebSocket error");
        setConnectionStatus("unstable");
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setConnectionStatus("disconnected");
        // Attempt to reconnect after 3 seconds
        setTimeout(() => connectWebSocket(), 3000);
      };
    };

    connectWebSocket();
  }, []);

  // Update lane data based on scenario (replaced with API-driven updates)
  useEffect(() => {
    const newLanes = { ...lanes };

    switch (scenario) {
      case "single-emergency":
        newLanes.north.hasEmergency = true;
        newLanes.north.emergencyDetection.ambulance = true;
        newLanes.north.status = "green";
        newLanes.north.waitTime = 0;
        newLanes.south.status = "red";
        newLanes.south.hasEmergency = false;
        newLanes.south.emergencyDetection = {
          ambulance: false,
          fireTruck: false,
          siren: false,
        };
        newLanes.east.status = "red";
        newLanes.east.hasEmergency = false;
        newLanes.east.emergencyDetection = {
          ambulance: false,
          fireTruck: false,
          siren: false,
        };
        newLanes.west.status = "red";
        newLanes.west.hasEmergency = false;
        newLanes.west.emergencyDetection = {
          ambulance: false,
          fireTruck: false,
          siren: false,
        };
        break;

      case "all-lanes":
        newLanes.north.hasEmergency = true;
        newLanes.north.emergencyDetection.ambulance = true;
        newLanes.south.hasEmergency = true;
        newLanes.south.emergencyDetection.fireTruck = true;
        newLanes.east.hasEmergency = true;
        newLanes.east.emergencyDetection.siren = true;
        newLanes.west.hasEmergency = true;
        newLanes.west.emergencyDetection.ambulance = true;
        newLanes.north.status = "green";
        newLanes.north.waitTime = 0;
        break;

      case "mixed":
        newLanes.north.hasEmergency = true;
        newLanes.north.emergencyDetection.ambulance = true;
        newLanes.north.status = "green";
        newLanes.north.waitTime = 0;
        newLanes.east.hasEmergency = true;
        newLanes.east.emergencyDetection.fireTruck = true;
        newLanes.east.status = "red";
        newLanes.east.waitTime = 15;
        newLanes.south.hasEmergency = false;
        newLanes.south.emergencyDetection = {
          ambulance: false,
          fireTruck: false,
          siren: false,
        };
        newLanes.west.hasEmergency = false;
        newLanes.west.emergencyDetection = {
          ambulance: false,
          fireTruck: false,
          siren: false,
        };
        break;

      default:
        Object.keys(newLanes).forEach((key) => {
          newLanes[key].hasEmergency = false;
          newLanes[key].emergencyDetection = {
            ambulance: false,
            fireTruck: false,
            siren: false,
          };
        });
        newLanes.north.status = "green";
        newLanes.north.waitTime = 0;
        newLanes.south.status = "red";
        newLanes.east.status = "red";
        newLanes.west.status = "red";
    }

    setLanes(newLanes);
  }, [scenario]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-mono text-white">
              Smart Traffic Junction Control
            </h1>
            <p className="text-sm text-zinc-400">
              Real-time monitoring & control system
            </p>
          </div>

          {/* Scenario selector */}
          <div className="flex gap-2">
            <button
              onClick={() => setScenario("normal")}
              className={`px-3 py-2 rounded text-sm font-mono transition-all ${
                scenario === "normal"
                  ? "bg-green-500 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              Normal
            </button>
            <button
              onClick={() => setScenario("single-emergency")}
              className={`px-3 py-2 rounded text-sm font-mono transition-all ${
                scenario === "single-emergency"
                  ? "bg-yellow-500 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              Single Emergency
            </button>
            <button
              onClick={() => setScenario("mixed")}
              className={`px-3 py-2 rounded text-sm font-mono transition-all ${
                scenario === "mixed"
                  ? "bg-orange-500 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              Mixed Emergency
            </button>
            <button
              onClick={() => setScenario("all-lanes")}
              className={`px-3 py-2 rounded text-sm font-mono transition-all ${
                scenario === "all-lanes"
                  ? "bg-red-500 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              All Lanes Critical
            </button>
            <div className="w-px bg-zinc-700 mx-2"></div>
            <button
              onClick={() =>
                setConnectionStatus(
                  connectionStatus === "connected"
                    ? "disconnected"
                    : connectionStatus === "disconnected"
                    ? "unstable"
                    : "connected"
                )
              }
              className={`px-3 py-2 rounded text-sm font-mono transition-all ${
                connectionStatus === "connected"
                  ? "bg-green-500 text-white"
                  : connectionStatus === "unstable"
                  ? "bg-yellow-500 text-white"
                  : "bg-red-500 text-white"
              }`}
            >
              API: {connectionStatus.toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left/Center: Video Feeds Grid */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-mono font-bold text-white">
                  Live Camera Feeds
                </h2>
                <div className="text-sm text-zinc-400 font-mono">
                  4 cameras active
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 h-[calc(100vh-300px)]">
                {/* North Feed */}
                <VideoFeed
                  label="Live Feed North"
                  direction="north"
                  status={lanes.north.status}
                  hasEmergency={lanes.north.hasEmergency}
                  isConnected={connectionStatus === "connected"}
                />

                {/* East Feed */}
                <VideoFeed
                  label="Live Feed East"
                  direction="east"
                  status={lanes.east.status}
                  hasEmergency={lanes.east.hasEmergency}
                  isConnected={connectionStatus === "connected"}
                />

                {/* South Feed */}
                <VideoFeed
                  label="Live Feed South"
                  direction="south"
                  status={lanes.south.status}
                  hasEmergency={lanes.south.hasEmergency}
                  isConnected={connectionStatus === "connected"}
                />

                {/* West Feed */}
                <VideoFeed
                  label="Live Feed West"
                  direction="west"
                  status={lanes.west.status}
                  hasEmergency={lanes.west.hasEmergency}
                  isConnected={connectionStatus === "connected"}
                />
              </div>
            </div>
          </div>

          {/* Right: Tabs Panel */}
          <div className="bg-zinc-900/50 border border-zinc-700 rounded-lg overflow-hidden h-[calc(100vh-300px)]">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="h-full flex flex-col"
            >
              <TabsList className="grid grid-cols-5 bg-zinc-900 border-b border-zinc-700 rounded-none">
                <TabsTrigger
                  value="north"
                  className="data-[state=active]:bg-zinc-800"
                >
                  North
                </TabsTrigger>
                <TabsTrigger
                  value="south"
                  className="data-[state=active]:bg-zinc-800"
                >
                  South
                </TabsTrigger>
                <TabsTrigger
                  value="east"
                  className="data-[state=active]:bg-zinc-800"
                >
                  East
                </TabsTrigger>
                <TabsTrigger
                  value="west"
                  className="data-[state=active]:bg-zinc-800"
                >
                  West
                </TabsTrigger>
                <TabsTrigger
                  value="emergency"
                  className="data-[state=active]:bg-red-900/30 data-[state=active]:text-red-400"
                >
                  🚨
                </TabsTrigger>
              </TabsList>

              <div className="flex-1 overflow-auto">
                <TabsContent value="north" className="m-0 h-full">
                  <LaneDetailPanel {...lanes.north} />
                </TabsContent>

                <TabsContent value="south" className="m-0 h-full">
                  <LaneDetailPanel {...lanes.south} />
                </TabsContent>

                <TabsContent value="east" className="m-0 h-full">
                  <LaneDetailPanel {...lanes.east} />
                </TabsContent>

                <TabsContent value="west" className="m-0 h-full">
                  <LaneDetailPanel {...lanes.west} />
                </TabsContent>

                <TabsContent value="emergency" className="m-0 h-full">
                  <EmergencyPanel emergencyState={getEmergencyState()} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Bottom Status Bar */}
      <BottomStatusBar
        lanes={{
          north: lanes.north,
          south: lanes.south,
          east: lanes.east,
          west: lanes.west,
        }}
        connectionStatus={connectionStatus}
      />

      {/* System Footer */}
      <StatusFooter status={systemStatus} />
    </div>
  );
}
