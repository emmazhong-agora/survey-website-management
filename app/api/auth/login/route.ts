import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyPassword, createSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const result = await query("SELECT id, username, password_hash, full_name FROM admin_users WHERE username = $1", [
      username,
    ])

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const user = result.rows[0]
    const isValidPassword = await verifyPassword(password, user.password_hash)

    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    await createSession(user.id, user.username)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
      },
    })
  } catch (error: any) {
    console.error("[v0] Login error:", error)

    if (error.message?.includes("DATABASE_URL") || error.message?.includes("connect to database")) {
      return NextResponse.json(
        {
          error: "Database not configured. Please set up your AWS RDS connection in environment variables.",
        },
        { status: 503 },
      )
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
