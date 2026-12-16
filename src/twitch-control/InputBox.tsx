import {
  Box,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Fuse, { type FuseResult } from "fuse.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { channel } from "./constants";
import { fullCamList, fullPresetLists } from "./data/data";
import { useTwitch } from "./TwitchApiContext";
import { useCamsState } from "./useCamsState";
import LinkedCameraIcon from "@mui/icons-material/LinkedCamera";
import SyncProblemIcon from "@mui/icons-material/SyncProblem";
import { use7TV } from "./seven-tv-data";

const commands = new Fuse([
  "!ptzload",
  "!ptzzoom",
  "!ptzzooma",
  "!ptzfocus",
  "!ptzfocusa",
  "!swap",
  "!ptzgetinfo",
  "!scenecams",
  "!wolftext off",
  "!wolftext on",
  "!ptzautofocus",
  "!getvolume",
  "!setvolume",
  "!resetcam",
  "!resetlivecams",
]);

const cams = new Fuse([...fullCamList, "chin", "chin2", "chin3", "chin4"], {
  includeScore: true,
});

const camSearch = (
  q: string,
  {
    promoteList,
    nameReplacer,
  }: {
    promoteList?: undefined | (string | null | undefined)[];
    nameReplacer?: undefined | ((n: string) => string);
  } = {},
) => {
  const r = cams.search(q);
  const getNewScore = (i: FuseResult<string>): number => {
    const s = 0.5 + (i.score ?? 1);
    if (promoteList?.some((p) => p === i.item)) {
      return s / 10;
    }

    if (i.item.slice(0, 3) === q.slice(0, 3)) {
      return s / 3;
    }
    if (i.item.slice(0, 2) === q.slice(0, 2)) {
      return s / 2.5;
    }
    if (i.item.slice(0, 1) === q.slice(0, 1)) {
      return s / 2;
    }
    return s;
  };

  return r
    .toSorted((a, b) => getNewScore(a) - getNewScore(b))
    .map((r) => ({ ...r, item: nameReplacer?.(r.item) || r.item }));
};

const presetMatchers = Object.fromEntries(
  Object.entries(fullPresetLists).map(
    ([k, v]) => [k.toLocaleLowerCase(), new Fuse(v)] as const,
  ),
);
const presetSearch = (
  cam: string,
  q: string,
  {
    nameReplacer,
  }: {
    nameReplacer?: undefined | ((n: string) => string);
  } = {},
) => {
  const matcher = presetMatchers[cam.toLocaleLowerCase()];
  if (!matcher) {
    return null;
  }
  return matcher
    .search(q)
    .map((r) => ({ ...r, item: nameReplacer?.(r.item) || r.item }));
};

const getCompletions = (
  searchValue: string,
  promoteList?: (string | null | undefined)[],
  nameReplacer?: (n: string) => string,
) => {
  if (!searchValue) {
    return [];
  }
  const tokens = searchValue.trim().split(/\s+/);
  if (tokens.length === 1) {
    return commands.search(searchValue).map((r) => r.item + " ");
  }

  if (tokens[1]?.match(/^\d+$/) && tokens[0] === "!swap") {
    return [1, 2, 3, 4, 5, 6]
      .map((v) => String(v))
      .filter((v) => v !== tokens[1])
      .map((v) => tokens[0] + " " + tokens[1] + " " + v);
  }

  if (tokens.length === 2 && tokens[1]) {
    return camSearch(tokens[1], { promoteList, nameReplacer }).map(
      (r) => tokens[0] + " " + r.item + " ",
    );
  }

  if (
    tokens.length === 3 &&
    tokens[0] === "!ptzload" &&
    tokens[1] &&
    tokens[2]
  ) {
    const result = presetSearch(tokens[1], tokens[2], { nameReplacer });
    if (result) {
      return result.map(
        (r) => tokens[0] + " " + tokens[1] + " " + r.item + " ",
      );
    }
  }

  if (
    tokens.length >= 3 &&
    tokens[0] === "!ptzzoom" &&
    tokens[1] &&
    tokens[2]?.match(/^\d+$/)
  ) {
    return [tokens.slice(0, 3).join(" ") + " off "];
  }

  if (tokens.length === 3 && tokens[2] && tokens[0] === "!swap") {
    return camSearch(tokens[2], { nameReplacer })
      .filter((r) => r.item !== tokens[1])
      .map((r) => tokens[0] + " " + tokens[1] + " " + r.item + " ");
  }

  return [];
};

export const InputBox: React.FC = () => {
  const [history, setHistory] = useState<string[]>([]);
  const appendHistory = useCallback(
    (v: string) =>
      setHistory((h) => {
        if (h.findLast(Boolean) === v) {
          return h;
        }
        return [v, ...h].slice(0, 25);
      }),
    [],
  );
  const lastMessageRef = useRef({ text: "", time: 0 });
  const { apiClient, self } = useTwitch();
  const [displayValue, setDisplayValue] = useState("");
  const typedInputRef = useRef("");
  const historyIndexRef = useRef<null | number>(null);
  const compIndexRef = useRef<null | number>(null);
  const { sceneCamsRef } = useCamsState();
  const [completionTooltip, setCompletionTooltip] = useState("");
  const [completions, setCompletions] = useState<string[]>([]);
  const [camState, setCamState] = useState("");
  const sevenTvEmotes = use7TV();
  const nameReplacer: (input: string) => string = useMemo(() => {
    const emoteNames = [...(sevenTvEmotes?.keys() || [])];
    if (!emoteNames.length) {
      return (i) => i;
    }
    const keys = new Set(emoteNames.map((k) => k.toLocaleLowerCase()));

    const map = new Map(
      [...keys.keys()].map(
        (k) =>
          [
            k,
            emoteNames.filter(
              (e) => k.toLocaleLowerCase() === e.toLocaleLowerCase(),
            ),
          ] as const,
      ),
    );

    return (input) => {
      const e = map.get(input.toLocaleLowerCase());
      if (!e?.length) {
        return input;
      }
      return e[Date.now() % e.length] || input;
    };
  }, [sevenTvEmotes]);

  const updateCamStateTooltip = useCallback(() => {
    setCamState(sceneCamsRef.current.join(" ").trim());
  }, [sceneCamsRef]);

  const updateCompletions = useCallback(
    (searchValue: string) => {
      const newCompletions = getCompletions(
        searchValue,
        sceneCamsRef.current,
        nameReplacer,
      );
      compIndexRef.current = null;
      setCompletions(newCompletions);
      setCompletionTooltip(newCompletions[0] || "");

      updateCamStateTooltip();
    },
    [nameReplacer, sceneCamsRef, updateCamStateTooltip],
  );

  return (
    <form
      style={{ display: "contents" }}
      onSubmit={(ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        historyIndexRef.current = null;
        compIndexRef.current = null;
        setCompletionTooltip("");
        void (async () => {
          if (!apiClient) {
            throw new Error("missing api client");
          }
          if (!self) {
            throw new Error("missing self");
          }
          console.info("submit: " + JSON.stringify(displayValue));
          let newMessage = displayValue.trim().replaceAll(/\s+/g, " ");
          setDisplayValue("");
          typedInputRef.current = "";
          if (!newMessage) {
            console.info("blank message");
            return;
          }
          appendHistory(newMessage);
          if (
            lastMessageRef.current.text === newMessage &&
            Date.now() - lastMessageRef.current.time < 32_000
          ) {
            newMessage += "  \u{2027}";
          }
          const result = await apiClient.asUser(self, (c) =>
            c.chat.sendChatMessage(channel, newMessage),
          );
          if (!result.isSent) {
            throw new Error(`error sending message: ${JSON.stringify(result)}`);
          }
          lastMessageRef.current = { text: newMessage, time: Date.now() };
        })();
      }}
    >
      <Box sx={{ position: "relative" }}>
        <Typography
          variant="subtitle2"
          color="textSecondary"
          component="div"
          sx={{ position: "absolute", top: "100%", ml: 2 }}
        >
          {completionTooltip}
        </Typography>
        <TextField
          label=""
          fullWidth
          size="small"
          value={displayValue}
          margin="none"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start" sx={{ cursor: "default" }}>
                  {camState ? (
                    <Tooltip
                      title={camState}
                      placement="top"
                      onOpen={() => updateCamStateTooltip()}
                    >
                      <LinkedCameraIcon sx={{ color: "text.secondary" }} />
                    </Tooltip>
                  ) : (
                    <Tooltip
                      title="<missing cam state>"
                      onOpen={() => updateCamStateTooltip()}
                    >
                      <SyncProblemIcon sx={{ color: "warning.main" }} />
                    </Tooltip>
                  )}
                </InputAdornment>
              ),
            },
          }}
          onKeyDown={(e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) {
              return;
            }

            if (e.key === "Tab") {
              if (!displayValue) {
                return;
              }

              e.preventDefault();
              e.stopPropagation();

              if (e.shiftKey) {
                const newIndex =
                  compIndexRef.current === null || compIndexRef.current <= 0
                    ? 0
                    : compIndexRef.current - 1;
                const newComp = completions[newIndex];
                if (newComp) {
                  setDisplayValue(newComp);
                  setCompletionTooltip("");
                  compIndexRef.current = newIndex;
                }
              } else {
                const newIndex =
                  compIndexRef.current === null ? 0 : compIndexRef.current + 1;
                const newComp = completions[newIndex];
                if (newComp) {
                  setDisplayValue(newComp);
                  setCompletionTooltip("");
                  compIndexRef.current = newIndex;
                }
              }

              return;
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              e.stopPropagation();

              const newIndex =
                historyIndexRef.current === null
                  ? 0
                  : historyIndexRef.current + 1;
              const historyEntry = history[newIndex];
              if (historyEntry) {
                updateCompletions(historyEntry);
                setDisplayValue(historyEntry);
                historyIndexRef.current = newIndex;
              }
              return;
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              e.stopPropagation();

              const newIndex =
                historyIndexRef.current === null || historyIndexRef.current <= 0
                  ? null
                  : historyIndexRef.current - 1;
              if (newIndex === null) {
                updateCompletions(typedInputRef.current);
                setDisplayValue(typedInputRef.current);
                historyIndexRef.current = newIndex;
                return;
              }
              const historyEntry = history[newIndex];
              if (historyEntry) {
                updateCompletions(historyEntry);
                setDisplayValue(historyEntry);
                historyIndexRef.current = newIndex;
              }
              return;
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              historyIndexRef.current = null;
              setDisplayValue(typedInputRef.current);
              updateCompletions(typedInputRef.current);
            }
          }}
          onChange={(e) => {
            updateCompletions(e.target.value);
            typedInputRef.current = e.target.value;
            setDisplayValue(e.target.value);
          }}
        />
      </Box>
    </form>
  );
};
