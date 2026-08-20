import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /**
   * `next dev` binds to 0.0.0.0 but blocks cross-origin requests to dev-only
   * endpoints, which otherwise breaks opening the dev server from a phone on
   * the same Wi-Fi. These are the private LAN ranges only, and the setting has
   * no effect on production builds.
   */
  allowedDevOrigins: [
    '192.168.*.*',
    '10.*.*.*',
    '172.16.*.*',
    '172.17.*.*',
    '172.18.*.*',
    '172.19.*.*',
    '172.20.*.*',
    '172.21.*.*',
    '172.22.*.*',
    '172.23.*.*',
    '172.24.*.*',
    '172.25.*.*',
    '172.26.*.*',
    '172.27.*.*',
    '172.28.*.*',
    '172.29.*.*',
    '172.30.*.*',
    '172.31.*.*',
    '*.local',
    '*.trycloudflare.com',
    '*.app.github.dev',
  ],
}

export default nextConfig
