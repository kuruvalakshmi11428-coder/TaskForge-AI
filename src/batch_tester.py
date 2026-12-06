from click.testing import CliRunner


class BatchTester:

    def run(self, command, cases):

        results = []

        for index, case in enumerate(cases, 1):

            runner = CliRunner()

            result = runner.invoke(
                command,
                args=case.get("args", []),
                input=case.get("input")
            )

            expected_output = case.get("expected_output")
            expected_exit = case.get("expected_exit_code", 0)

            output_matches = (
                expected_output is None
                or result.output == expected_output
            )

            exit_matches = result.exit_code == expected_exit

            results.append({
                "case_id": index,
                "name": case.get("name", f"Case {index}"),
                "expected_output": expected_output,
                "actual_output": result.output,
                "expected_exit_code": expected_exit,
                "actual_exit_code": result.exit_code,
                "exception": (
                    str(result.exception)
                    if result.exception else None
                ),
                "passed": output_matches and exit_matches
            })

        passed = sum(item["passed"] for item in results)

        return {
            "total": len(results),
            "passed": passed,
            "failed": len(results) - passed,
            "results": results
        }