import { ImageResponse } from "next/og";

export const alt =
  "ForMethods — Interactive Programming & Web Technologies Reference";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const languages = ["Python", "JavaScript", "C++", "C#", "HTML", "CSS"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #0c0f12 0%, #131b19 55%, #172721 100%)",
          color: "#e8edf1",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                background: "#1b3029",
                border: "1px solid #2e4c41",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="38" height="38" viewBox="0 0 32 32">
                <path
                  fill="#9ad6b5"
                  fillRule="evenodd"
                  d="M19.3114 11.2806C18.8078 13.7555 18.3721 15.9023 18.0045 17.7209C17.6369 19.5396 17.2009 21.4409 16.6967 23.4248C16.4494 24.3968 16.0373 25.3512 15.4603 26.2881C14.8833 27.2249 14.2034 28.0341 13.4206 28.7154C12.5977 29.4369 11.7071 29.998 10.7487 30.3988C9.7904 30.7996 8.8045 31 7.7909 31C6.8776 31 6.1375 30.9098 5.5705 30.7295C5.0035 30.5491 4.5595 30.3186 4.2384 30.0381C3.9273 29.7575 3.7166 29.4469 3.6062 29.1062C3.4958 28.7655 3.4406 28.4299 3.4406 28.0992C3.4406 27.518 3.6485 27.0045 4.0644 26.5586C4.4802 26.1127 5.0388 25.8898 5.7402 25.8898C6.2813 25.8898 6.7497 26.0326 7.1455 26.3181C7.5413 26.6037 7.8795 26.9469 8.1601 27.3477C8.4406 27.7385 8.6886 28.1743 8.904 28.6553C9.1195 29.1363 9.2873 29.512 9.4076 29.7826C9.8284 29.3216 10.2242 28.6278 10.5949 27.7009C10.9657 26.774 11.3111 25.5391 11.6313 23.996L14.3174 11.2806L11.4065 11.2806L11.7682 9.7325L14.6622 9.7325L14.9137 8.5752C15.1207 7.6333 15.5022 6.7089 16.0584 5.8021C16.6145 4.8953 17.2883 4.0862 18.0799 3.3747C18.8414 2.6733 19.7207 2.1022 20.7177 1.6613C21.7147 1.2204 22.7142 1 23.7162 1C24.5879 1 25.3119 1.0827 25.888 1.248C26.4642 1.4133 26.9176 1.6413 27.2482 1.9319C27.5488 2.2024 27.7517 2.5055 27.8569 2.8412C27.9622 3.1769 28.0148 3.51 28.0148 3.8407C28.0148 4.0611 27.9723 4.3066 27.8872 4.5772C27.8022 4.8477 27.6697 5.0932 27.4897 5.3136C27.2697 5.5641 27.0371 5.7595 26.792 5.8998C26.5469 6.0401 26.1894 6.1102 25.7194 6.1102C25.1792 6.1102 24.7141 5.9674 24.3241 5.6819C23.934 5.3963 23.6039 5.0581 23.3338 4.6673C23.0437 4.2565 22.7987 3.8156 22.5987 3.3447C22.3986 2.8737 22.2337 2.498 22.1037 2.2174C21.6935 2.6884 21.3234 3.3747 20.9934 4.2766C20.6633 5.1784 20.3227 6.4208 19.9713 8.004L19.5949 9.7325L23.3855 9.7325L23.026 11.2806ZM28.5594 21.8317C28.5594 22.6232 28.2663 23.3096 27.6801 23.8908C27.094 24.4719 26.4001 24.7625 25.5985 24.7625C24.7868 24.7625 24.0879 24.4744 23.5018 23.8983C22.9156 23.3221 22.6225 22.6333 22.6225 21.8317C22.6225 21.0301 22.9156 20.3362 23.5018 19.75C24.0879 19.1638 24.7868 18.8707 25.5985 18.8707C26.4001 18.8707 27.094 19.1663 27.6801 19.7575C28.2663 20.3487 28.5594 21.0401 28.5594 21.8317Z"
                />
              </svg>
            </div>
            <div style={{ display: "flex", fontSize: "34px", fontWeight: 700, letterSpacing: "-0.03em" }}>
              ForMethods
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: "999px",
              border: "1px solid #2a3a35",
              background: "#131c1a",
              color: "#9ad6b5",
              fontSize: "18px",
              letterSpacing: "0.08em",
            }}
          >
            BROWSER-LOCAL RUNTIMES
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
              maxWidth: "960px",
            }}
          >
            Interactive Programming & Web Reference
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "27px",
              lineHeight: 1.45,
              color: "#a2aeb9",
              maxWidth: "920px",
            }}
          >
            Zero-to-hero guided lessons, instant method lookup, side-by-side
            comparisons, and live in-browser compilers.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {languages.map((lang) => (
              <div
                key={lang}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  background: "#1a2422",
                  border: "1px solid #2b3c37",
                  color: "#dce6ee",
                  fontSize: "20px",
                  fontWeight: 600,
                }}
              >
                {lang}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              color: "#9ad6b5",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            egun.dev/formethods
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

