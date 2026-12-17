import { NextApiRequest, NextApiResponse } from "next"
import { getPosts } from "../../apis"

// for all path revalidate, https://<your-site.com>/api/revalidate?secret=<token>
// for specific path revalidate, https://<your-site.com>/api/revalidate?secret=<token>&path=<path>
// example, https://<your-site.com>/api/revalidate?secret=이것은_키&path=feed
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { secret, path } = req.query
  // 환경변수가 없을 때 secret 없이 부르면 undefined === undefined로 통과하는 걸 막는다
  if (!process.env.TOKEN_FOR_REVALIDATE) {
    return res.status(500).json({ message: "TOKEN_FOR_REVALIDATE is not set" })
  }
  if (secret !== process.env.TOKEN_FOR_REVALIDATE) {
    return res.status(401).json({ message: "Invalid token" })
  }

  try {
    if (path && typeof path === "string") {
      // "timezone-..."처럼 슬래시 없이 넣어도 되게 앞에 / 를 붙인다
      await res.revalidate(path.startsWith("/") ? path : `/${path}`)
      return res.json({ revalidated: true, paths: [path] })
    }

    // path 없이 부르면 메인 목록(/)과 모든 글을 한 번에 다시 만든다
    const posts = await getPosts()
    const paths = ["/", ...posts.map((row) => `/${row.slug}`)]
    await Promise.all(paths.map((p) => res.revalidate(p)))

    res.json({ revalidated: true, paths })
  } catch (err) {
    return res.status(500).send("Error revalidating")
  }
}
