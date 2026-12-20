import { parserDom } from "@/core/source/html/parserDom";

/** The source's sign-in page: its CSRF token, and whether the form is there at all (a signed-out session) */
export default function LoginPage(html: string) {
  const $ = parserDom(html);
  return {
    csrf: $("input[name='_csrf']").attr("value"),
    hasForm: $("form#SignInForm input[name='password']").length > 0,
  };
}
