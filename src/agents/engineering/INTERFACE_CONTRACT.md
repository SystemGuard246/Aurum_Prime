# Aurum-Engineering Interface Contract
status: SCAFFOLDED
# Standard types ensure Marcus-Prime can fan out work uniformly across all 7 stacks.

## TaskRequest
- task_id: string
- stack_id: string
- agent_target: string
- priority: P0|P1|P2|P3|P4
- payload: object
- parent_budget_seconds: number
- deadline_iso: string

## TaskResult
- task_id: string
- agent_id: string
- stack_id: string
- status: COMPLETE|YIELDED|FAILED|BLOCKED
- output: object
- confidence: number (0-1)
- time_used_seconds: number

## OutcomeReport
- stack_id: string
- goal_id: string
- summary: string
- tasks_completed: number
- tasks_failed: number
- escalations: array
- reported_to: marcus-prime
