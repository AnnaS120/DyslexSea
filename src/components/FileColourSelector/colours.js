export const FILE_COLOUR_OPTIONS = [
    { label: "Soft blue", value: "soft-blue", light: "#D6E6F5", dark: "#7FB3E6" },
    { label: "Pale yellow", value: "pale-yellow", light: "#FFF6C2", dark: "#E8D36A" },
    { label: "Soft green", value: "soft-green", light: "#D7EED9", dark: "#7FCB8C" },
    { label: "Peach", value: "peach", light: "#FFDAB9", dark: "#F2A97A" },
];

export const NO_FILE_COLOUR = null;

export function getFileColour(value) {
    return FILE_COLOUR_OPTIONS.find((colour) => colour.value === value) ?? null;
}
