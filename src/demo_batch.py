import click
import json

from batch_tester import BatchTester


@click.command()
@click.option("--name", required=True)
def greet(name):
    click.echo(f"Hello, {name}!")


cases = [
    {
        "name": "Valid name",
        "args": ["--name", "Alex"],
        "expected_output": "Hello, Alex!\n",
        "expected_exit_code": 0
    },
    {
        "name": "Missing required option",
        "args": [],
        "expected_exit_code": 2
    },
    {
        "name": "Incorrect expected output",
        "args": ["--name", "Sam"],
        "expected_output": "Welcome, Sam!\n",
        "expected_exit_code": 0
    }
]

tester = BatchTester()
report = tester.run(greet, cases)

print(json.dumps(report, indent=2))