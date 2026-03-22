/**
 * Platform logo SVGs — accurate brand marks for LeetCode, Codeforces, and CodeChef.
 * Usage: <PlatformLogo platform="leetcode" size={20} />
 */
export default function PlatformLogo({ platform, size = 20, className = "" }) {
  const s = size;
  switch (platform?.toLowerCase()) {
    case "leetcode":
    case "lc":
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 95 111"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* LeetCode logo mark */}
          <path
            d="M68.1 83.2H27.3c-1.8 0-3.3-1.5-3.3-3.3s1.5-3.3 3.3-3.3h40.8c1.8 0 3.3 1.5 3.3 3.3s-1.5 3.3-3.3 3.3z"
            fill="#FFA116"
          />
          <path
            d="M43.5 97.8c-1.7 0-3.3-.7-4.5-1.9L15.6 72.5c-2.5-2.5-2.5-6.5 0-9l23.4-23.4c2.5-2.5 6.5-2.5 9 0 2.5 2.5 2.5 6.5 0 9L29.1 68l18.9 18.9c2.5 2.5 2.5 6.5 0 9-.9 1.2-2.7 1.9-4.5 1.9z"
            fill="#B3B3B3"
          />
          <path
            d="M55 13.8c-2.5-2.5-6.5-2.5-9 0L22.6 37.2c-2.5 2.5-2.5 6.5 0 9L46 69.6c2.5 2.5 6.5 2.5 9 0 2.5-2.5 2.5-6.5 0-9L36.1 41.7l18.9-18.9c2.5-2.5 2.5-6.5 0-9z"
            fill="#FFA116"
          />
        </svg>
      );

    case "codeforces":
    case "cf":
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Codeforces "CF" style blocks */}
          <rect x="2" y="8" width="5" height="13" rx="1" fill="#1F8DD6" />
          <rect x="9.5" y="2" width="5" height="19" rx="1" fill="#ED3237" />
          <rect x="17" y="5" width="5" height="16" rx="1" fill="#1F8DD6" />
        </svg>
      );

    case "codechef":
    case "cc":
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* CodeChef chef hat */}
          <path
            d="M32 6C24 6 18 12 18 19c0 3.5 1.3 6.7 3.5 9.1L20 44h24l-1.5-15.9C44.7 25.7 46 22.5 46 19 46 12 40 6 32 6z"
            fill="#5B4638"
          />
          <path d="M20 44h24l-2 8H22l-2-8z" fill="#5B4638" />
          <path d="M24 52h16v4H24z" fill="#5B4638" />
          {/* highlights on hat */}
          <circle cx="24" cy="18" r="4" fill="#fff" opacity="0.2" />
          <circle cx="32" cy="13" r="5" fill="#fff" opacity="0.15" />
          <circle cx="40" cy="18" r="3" fill="#fff" opacity="0.15" />
        </svg>
      );

    default:
      return null;
  }
}
