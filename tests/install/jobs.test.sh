#!/usr/bin/env bash
# The jobs of the installer : what can be done at once runs at once, each job is said as it ends, a job waits for what
# another one makes, and a job that fails stops the installation once the others are over, with the end of its log.
source "$(dirname "$0")/lib.sh"

title "At once"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    one() { sleep 1; job_said 'one : done'; }
    two() { sleep 1; job_said 'two : done'; }
    three() { sleep 1; }
    started=\$SECONDS
    job one 'Job one' one
    job two 'Job two' two
    job three 'Job three' three
    await_jobs
    echo \"took \$((SECONDS - started)) s\"")
has "each job says what it did" "$out" "✅  one : done"
has "  the other one too" "$out" "✅  two : done"
has "  a job that says nothing : its title" "$out" "✅  Job three"
took=$(grep -oE 'took [0-9]+' <<<"$out" | grep -oE '[0-9]+')
if [ "${took:-9}" -le 2 ]; then ok "three jobs of a second : about a second ($took s)"; else ko "three jobs of a second : about a second" "$out"; fi
equal "  each one has its log, its exit status" "$(ls "$run" | sort | tr '\n' ' ')" "one.exit one.log one.said three.exit three.log two.exit two.log two.said "

title "A job that fails"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    good() { sleep 1; job_said 'good : done'; }
    bad() { echo 'about to fail'; false; echo 'never said'; }
    job good 'The good one' good
    job bad 'The bad one' bad
    await_jobs
    echo 'after the jobs'")
status=$?
equal "the installer stops" "$status" 1
has "  the job is said failed" "$out" "❌  The bad one failed (exit 1"
check "  the end of its log : the line that failed" grep -qE 'bad, line [0-9]+ : false \(exit 1\)' <<<"$out"
has "  what it said before" "$out" "about to fail"
hasnt "  nothing after the command that failed (errexit in the job)" "$out" "never said"
has "  the other job ended first" "$out" "✅  good : done"
has "  why the installation stopped" "$out" "The installation stopped : The bad one. Run the installer again once the cause is gone"
hasnt "  nothing after" "$out" "after the jobs"
has "  where the logs are" "$out" "The logs of the installer : $run"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    unset_variable() { echo \"\$NOT_SET_ANYWHERE\"; }
    job loose 'Loose' unset_variable
    await_jobs")
has "a variable that is not set : the job fails (nounset)" "$out" "❌  Loose failed"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    piped() { false | cat; echo 'went on'; }
    job piped 'Piped' piped
    await_jobs")
has "a pipe that fails : the job fails (pipefail)" "$out" "❌  Piped failed"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    stops() { fail 'it can not go on'; }
    job stops 'Stops' stops
    await_jobs")
has "fail in a job : that job ends, the installer says it" "$out" "❌  Stops failed (exit 1"
has "  with its words" "$out" "it can not go on"

title "A job waits for what another one makes"
run=$(new_run_dir)
# (in milliseconds : SECONDS counts the seconds of the clock, and a second can turn between two moments 0.1 s apart)
out=$(installer "RUN_DIR=$run
    since() { printf '%s' \$(( (\${EPOCHREALTIME//[!0-9]/} - started) / 1000 )); }
    maker() { sleep 1; say_ready thing; sleep 1; job_said \"maker : done at \$(since)\"; }
    user() { wait_ready thing maker; job_said \"user : went on at \$(since)\"; }
    started=\${EPOCHREALTIME//[!0-9]/}
    job maker 'Maker' maker
    job user 'User' user
    await_jobs")
went=$(grep -oE 'went on at [0-9]+' <<<"$out" | grep -oE '[0-9]+$')
done_at=$(grep -oE 'done at [0-9]+' <<<"$out" | grep -oE '[0-9]+$')
if [ -n "$went" ] && [ -n "$done_at" ] && [ "$went" -ge 1000 ] && [ "$went" -lt "$done_at" ]; then
    ok "it goes on once the thing is ready ($went ms), before the maker ends ($done_at ms)"
else
    ko "it goes on once the thing is ready, before the maker ends" "$out"
fi
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    maker() { sleep 1; false; say_ready thing; }
    user() { wait_ready thing maker; job_said 'user : went on'; }
    job maker 'Maker' maker
    job user 'User' user
    await_jobs")
has "the maker fails : the job waiting stops too, and says why" "$out" "waited for 'thing' : the job 'maker' ended without it"
hasnt "  it does not go on" "$out" "user : went on"
has "  both are said failed" "$out" "❌  User failed"

title "Warnings"
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run
    careful() { warn 'something to know'; job_said 'careful : done'; }
    job careful 'Careful' careful
    await_jobs")
if [ "$(grep -n 'careful : done' <<<"$out" | cut -d: -f1)" -lt "$(grep -n 'something to know' <<<"$out" | cut -d: -f1)" ] 2>/dev/null; then
    ok "said with the job, after it"
else
    ko "said with the job, after it" "$out"
fi
equal "  kept for the end of the run" "$(cat "$run/warnings")" "something to know"

title "Stopped"
run=$(new_run_dir)
started=$(date +%s)
out=$(installer "RUN_DIR=$run
    long() { sleep 30; }
    job long 'Long' long
    sleep 1
    stop_jobs
    await_jobs")
took=$(($(date +%s) - started))
if [ "$took" -le 5 ]; then ok "a job of 30 seconds stops at once ($took s)"; else ko "a job of 30 seconds stops at once" "$took s"; fi
has "  said stopped" "$out" "❌  Long failed"
sleep 0.5
refute "  with what it started (its sleep)" pgrep -f "sleep 30"

finish
