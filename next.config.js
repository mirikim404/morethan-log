/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // 다른 글로 갔다가 뒤로 가면 읽던 자리로 돌아온다
    scrollRestoration: true,
  },
  images: {
    // 540, 675, 810, 1080은 본문 사진 폭(540px)의 1배, 1.25배, 1.5배, 2배다 (NotionImage)
    deviceSizes: [540, 640, 675, 750, 810, 828, 1080, 1200, 1920, 2048, 3840],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.notion.so',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com', // accept all subdomains of googleusercontent.com
      },
      {
        protocol: 'https',
        hostname: 's3-us-west-2.amazonaws.com',
      },
    ],
  },
}

module.exports = nextConfig
