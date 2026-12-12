import { easeInQuint, easeOutQuint } from "@/lib/utils";
import { useKeyEvent } from "@/stores/key_event";
import { useKeyStyle } from "@/stores/key_style";
import { alignmentForColumn, alignmentForRow } from "@/types/style";
import { AnimatePresence, motion, Variants } from "motion/react";
import { useMemo } from "react";
import { Keycap } from "./keycaps";
import { isCombo, KeyEvent } from "@/types/event";


const fadeVariants: Variants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
}

export const KeyOverlay = () => {
    const pressedKeys = useKeyEvent(state => state.pressedKeys);
    const groups = useKeyEvent(state => state.groups);
    const showHistory = useKeyEvent(state => state.showEventHistory);

    const appearance = useKeyStyle(state => state.appearance);
    const text = useKeyStyle(state => state.text);
    const border = useKeyStyle(state => state.border);
    const background = useKeyStyle(state => state.background);

    const alignment = appearance.flexDirection === "row"
        ? alignmentForRow[appearance.alignment]
        : alignmentForColumn[appearance.alignment];

    const containerStyle = {
        flexDirection: appearance.flexDirection,
        paddingTop: appearance.alignment.startsWith("top") ? appearance.marginY : 0,
        paddingBottom: appearance.alignment.startsWith("bottom") ? appearance.marginY : 0,
        paddingLeft: appearance.alignment.endsWith("left") ? appearance.marginX : 0,
        paddingRight: appearance.alignment.endsWith("right") ? appearance.marginX : 0,
        // centered alignment: margin X can't move it, so shift it by offsetX
        ...(appearance.alignment.endsWith("-center") && { transform: `translateX(${appearance.offsetX ?? 0}px)` }),
        alignItems: alignment.alignItems,
        justifyContent: alignment.justifyContent,
        gap: text.size * 0.5,
    };

    const groupStyle = {
        display: "flex",
        columnGap: appearance.style === "minimal" ? text.size * 0.15 : text.size * 0.3,
        ...(background.enabled && {
            paddingInline: text.size * 0.4,
            paddingBlock: appearance.style === "minimal" ? text.size * 0.25 : text.size * 0.4,
            background: background.color,
            borderRadius: border.radius * (text.size * 1.75),
        }),
    }

    const variants = useMemo<Variants>(() => {
        switch (appearance.animation) {
            case "none":
                return {
                    visible: {},
                    hidden: {}
                };
            case "fade":
                return fadeVariants;
            case "zoom":
                return {
                    visible: { scale: 1, opacity: 1 },
                    hidden: { scale: 0, opacity: 0 }
                };
            case "float":
                return {
                    visible: { opacity: 1, y: 0 },
                    hidden: { opacity: 0, y: text.size }
                };
            case "slide":
                return {
                    visible: { opacity: 1, x: 0 },
                    hidden: { opacity: 0, x: text.size }
                };
        }
    }, [appearance.animation, text.size]);

    // a Ctrl/Shift/Alt shortcut is drawn as one keycap; it keeps the first key's
    // React key so it grows in place instead of being swapped out
    const toCaps = (keys: KeyEvent[]) => isCombo(keys.map(key => key.name))
        ? [{ id: keys[0].name, event: keys[keys.length - 1], combo: keys, lastest: true }]
        : keys.map((event, index) => ({ id: event.name, event, combo: undefined, lastest: index === keys.length - 1 }));

    if (appearance.animation === "none") {
        return (
            <div className="w-full h-full flex" style={containerStyle}>
                {groups.map((group, groupIndex) => (
                    <div
                        key={group.createdAt}
                        style={groupStyle}
                        className={background.enabled ? "overflow-hidden" : ""}
                    >
                        {toCaps(group.keys).map(({ id, event, combo, lastest }) => (
                            <Keycap
                                key={id}
                                event={event}
                                combo={combo}
                                lastest={lastest}
                                isPressed={groups.length - 1 === groupIndex && event.in(pressedKeys)}
                            />
                        ))}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="w-full h-full flex" style={containerStyle}>
            <AnimatePresence>
                {groups.map((group, groupIndex) => (
                    <motion.div
                        key={group.createdAt}
                        layout={showHistory ? "position" : false}
                        variants={fadeVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        style={groupStyle}
                        className={background.enabled ? "overflow-hidden" : ""}
                        transition={{
                            ease: [easeOutQuint, easeInQuint],
                            duration: showHistory ? appearance.animationDuration : 0
                        }}
                    >
                        <AnimatePresence>
                            {toCaps(group.keys).map(({ id, event, combo, lastest }) => (
                                <motion.div
                                    key={id}
                                    layout="position"
                                    variants={variants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="hidden"
                                    transition={{
                                        ease: [easeOutQuint, easeInQuint],
                                        duration: appearance.animationDuration,
                                        layout: { duration: appearance.animationDuration / 3, ease: easeOutQuint },
                                    }}
                                >
                                    <Keycap
                                        event={event}
                                        combo={combo}
                                        lastest={lastest}
                                        isPressed={groups.length - 1 === groupIndex && event.in(pressedKeys)}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};