import type { PoolConfig } from "pg"
import { parseIntoClientConfig } from "pg-connection-string"
import fs from "fs"

function truthy(value: string | undefined) {
  if (!value) return false
  return ["1", "true", "yes", "on"].includes(value.toLowerCase())
}

function withQueryParam(url: string, key: string, value: string) {
  const parsed = new URL(url)
  if (!parsed.searchParams.has(key)) {
    parsed.searchParams.set(key, value)
  }
  return parsed.toString()
}

export function getPgPoolConfig(): PoolConfig {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL environment variable is not configured. Please add your AWS RDS connection string in the environment variables.",
    )
  }

  let effectiveUrl = databaseUrl

  const strictSsl = truthy(process.env.DATABASE_SSL_STRICT)
  const parsedUrl = new URL(effectiveUrl)
  const sslmode = parsedUrl.searchParams.get("sslmode")
  const sslrootcert = parsedUrl.searchParams.get("sslrootcert")

  const wantsLibpqCompat = truthy(process.env.DATABASE_SSL_LIBPQ_COMPAT)
  if (wantsLibpqCompat) {
    effectiveUrl = withQueryParam(effectiveUrl, "uselibpqcompat", "true")
  } else if (!strictSsl) {
    // pg-connection-string currently treats `sslmode=require|prefer|verify-ca` as `verify-full` unless
    // uselibpqcompat=true is set. That can fail with "self-signed certificate in certificate chain"
    // depending on runtime trust store / interception proxies.
    if (
      sslmode &&
      ["require", "prefer", "verify-ca"].includes(sslmode) &&
      !parsedUrl.searchParams.has("uselibpqcompat") &&
      !sslrootcert
    ) {
      effectiveUrl = withQueryParam(effectiveUrl, "uselibpqcompat", "true")
    }
  }

  const config = parseIntoClientConfig(effectiveUrl) as PoolConfig

  const caPem = process.env.DATABASE_SSL_CA_PEM
  const caFile = process.env.DATABASE_SSL_CA_FILE
  const noVerify = truthy(process.env.DATABASE_SSL_NO_VERIFY)

  const isProduction = process.env.NODE_ENV === "production"

  const existingSsl =
    typeof config.ssl === "object" && config.ssl ? config.ssl : config.ssl ? {} : undefined

  if (caFile && !caPem) {
    config.ssl = {
      ...existingSsl,
      ca: fs.readFileSync(caFile, "utf8"),
      rejectUnauthorized: true,
    }
  } else if (caPem) {
    config.ssl = {
      ...existingSsl,
      ca: caPem,
      rejectUnauthorized: true,
    }
  } else if (noVerify) {
    config.ssl = {
      ...existingSsl,
      rejectUnauthorized: false,
    }
  } else if (isProduction) {
    // Keep a pragmatic production default (matches prior behavior in lib/db.ts):
    // use TLS but do not fail hard on certificate chain issues unless user opts into strict mode.
    if (!strictSsl) {
      config.ssl = {
        ...existingSsl,
        rejectUnauthorized: false,
      }
    }
  }

  return config
}
