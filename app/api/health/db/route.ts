import { NextResponse } from "next/server";
import { connectToDatabase, sanitizeMongoUri } from "@/lib/mongodb";

export async function GET() {
  const startTime = Date.now();
  const rawUri = process.env.MONGODB_URI;
  const sanitizedUri = sanitizeMongoUri(rawUri);

  try {
    const mongoose = await connectToDatabase();
    const readyState = mongoose.connection.readyState;
    const isConnected = readyState === 1;

    if (!isConnected) {
      return NextResponse.json(
        {
          success: false,
          status: "connecting_or_disconnected",
          readyState,
          sanitizedUri,
          message: "Database connection state is not fully active.",
        },
        { status: 503 }
      );
    }

    // Perform an active ping against the MongoDB database
    const pingResult = await mongoose.connection.db?.admin().ping();
    const latencyMs = Date.now() - startTime;

    return NextResponse.json(
      {
        success: true,
        status: "connected",
        readyState,
        databaseName: mongoose.connection.name || "brick",
        clusterHost: mongoose.connection.host,
        sanitizedUri,
        latencyMs,
        ping: pingResult,
        timestamp: new Date().toISOString(),
        message: "Successfully connected to MongoDB Atlas cluster.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const latencyMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown connection error";
    // Sanitize any potential accidental credentials in the error message
    const sanitizedError = sanitizeMongoUri(errorMessage);

    console.error("MongoDB Atlas Connection Error:", sanitizedError);

    return NextResponse.json(
      {
        success: false,
        status: "connection_failed",
        sanitizedUri,
        latencyMs,
        error: sanitizedError,
        timestamp: new Date().toISOString(),
        message:
          "Failed to establish connection with MongoDB Atlas. Please verify network access, IP whitelisting, and credentials.",
      },
      { status: 500 }
    );
  }
}
