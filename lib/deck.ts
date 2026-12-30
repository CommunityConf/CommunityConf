export const inbox = "joincommunityconf@gmail.com";
export const subject = "CommunityConf 2027 sponsorship deck request";
export function message(data: FormData) {
  return [
    "Please send me the CommunityConf 2027 sponsorship deck.",
    "",
    "Name: " + data.get("name"),
    "Organization: " + data.get("organization"),
    "Email: " + data.get("email"),
    "",
    "Sponsorship interest:",
    String(data.get("query")),
  ].join("\n");
}
