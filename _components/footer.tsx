import { siteCopyright } from "../constants.ts";

export default function Footer() {
  const linkedin = process.env.LINKEDIN_USERNAME?.trim();
  const instagram = process.env.INSTAGRAM_USERNAME?.trim();
  const github = process.env.GITHUB_USERNAME?.trim();

  return (
    <footer class="site-footer">
      <div class="footer-content">
        <p class="footer-copyright">
          © {new Date().getFullYear()} {siteCopyright}
        </p>
        <p class="footer-license">
          <a href="/license/">License</a>
        </p>
        <ul class="footer-links" aria-label="Footer links">
          {linkedin && (
            <li>
              <a
                href={`https://www.linkedin.com/in/${linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                LinkedIn
              </a>
            </li>
          )}
          {instagram && (
            <li>
              <a
                href={`https://www.instagram.com/${instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                Instagram
              </a>
            </li>
          )}
          {github && (
            <li>
              <a
                href={`https://github.com/${github}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                GitHub
              </a>
            </li>
          )}
          <li>
            <a href="/sitemap.xml">Sitemap</a>
          </li>
          <li>
            <a href="/feed.rss">RSS</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
