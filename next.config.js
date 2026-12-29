/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // 다른 글로 갔다가 뒤로 가면 읽던 자리로 돌아온다
    scrollRestoration: true,
  },
  images: {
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
