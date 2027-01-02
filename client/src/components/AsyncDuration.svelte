<script lang="ts">
  export let duration
  export let defaultValue = ''
</script>

<span>
  {duration
    ? `${Temporal.Duration.from(duration).total({ unit: 'days', relativeTo: Temporal.Now.plainDateISO() })} days`
    : defaultValue}
</span>
