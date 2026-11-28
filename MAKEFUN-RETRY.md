# Retry make-minecraft-01

Save this guide and `makefun-submit.mjs` in the **unpacked make.fun kit root**, next to the `cli/` directory. They are operator tooling: do not commit or bundle them with the entry.

The server rejected the form because `recording_ids` was missing. It did not run the game, and this attempt did not count. Changing the game or its dossier will not fix this rejection.

## Obtain a sealed recording

If you already have an eligible sealed recording for the exact entry you intend to submit, reuse its ID and skip to Submit. If the entry was built outside an eligible recorded Freebuff session, start over from a clean, permitted starter repository. Starting a recorder now cannot retroactively capture earlier work. Do not reuse work written by another agent or upload a transcript in its place.

1. Install Freebuff (`npm install -g freebuff`) and sign in before the build. Once the competition is open, start the recorder from the unpacked kit **before** launching Freebuff. These commands use Bash:

   ```sh
   cd "/absolute/path/to/unpacked-kit"
   REPO="/absolute/path/to/entry-repository"
   node cli/makefun.mjs record --competition make-minecraft-01 --source "$REPO" &
   ```

   Wait for the recorder to confirm it is running. Keep it running throughout the build.

2. In a separate terminal, start the sole build session from the entry repository:

   ```sh
   cd "/absolute/path/to/entry-repository"
   CODEBUFF_TRACE=1 freebuff
   ```

3. As the first action **inside that Freebuff session**, have Freebuff run the following command with your real paths before it writes any project files. Verify that the command succeeds and the init anchor appears in the session. Running init in a separate operator terminal does not put the anchor in the session.

   ```sh
   node "/absolute/path/to/unpacked-kit/cli/makefun.mjs" init --license MIT --keypair "/absolute/path/to/keypair"
   ```

   Build, test, and commit the entry in that same Freebuff session. Then exit Freebuff cleanly. Do not amend the entry or add unrecorded work afterward.

4. Back in the kit terminal, stop the recorder and wait for sealing to succeed. Copy the sealed recording ID issued by the kit:

   ```sh
   node cli/makefun.mjs record --stop --competition make-minecraft-01
   ```

## Submit

Check the current transcript gate before retrying:

```sh
curl -fsS https://make.fun/api/competitions/make-minecraft-01/requirements
```

The supplied rules excerpt cuts off at `--harness-`. Use the live requirements and the kit's full transcript gate to identify any additional required run facts. The helper supplies `--harness freebuff`; append `--` followed by any additional required CLI flags and their actual values to the command you choose below.

From the kit root, with the entry repository checked out at the recorded commit:

```sh
REPO="/absolute/path/to/entry-repository"
KEYPAIR="/absolute/path/to/keypair"
TITLE="Your entry title"
read -r -p 'Sealed recording ID: ' RECORDING_ID
```

For a source bundle:

```sh
node makefun-submit.mjs "$REPO" "$RECORDING_ID" "$TITLE" "$KEYPAIR"
```

Or, for GitHub, push the exact recorded commit so the grader can fetch it, then use:

```sh
node makefun-submit.mjs "$REPO" "$RECORDING_ID" "$TITLE" "$KEYPAIR" --repo-url 'https://github.com/OWNER/REPO'
```

The helper requires a recording ID and passes it as `--recording` to the official CLI, which sets `recording_ids` and assembles the strict-transcript submission. Do not attach exported session logs or handcraft `makefun-run.json`; the CLI supplies the single permitted run-record file. Retry before **2026-11-30 21:00 UTC**.
