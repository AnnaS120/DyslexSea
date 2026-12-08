export const FILE_COLOUR_OPTIONS = [
    { label: "Soft blue", value: "soft-blue", light: "#D6E6F5", dark: "#23384F" },
    { label: "Pale yellow", value: "pale-yellow", light: "#FFF6C2", dark: "#4A4426" },
    { label: "Soft green", value: "soft-green", light: "#D7EED9", dark: "#24402B" },
    { label: "Peach", value: "peach", light: "#FFDAB9", dark: "#4F3527" },
];

export const NO_FILE_COLOUR = null;

export function getFileColour(value) {
    return FILE_COLOUR_OPTIONS.find((colour) => colour.value === value) ?? null;
}
