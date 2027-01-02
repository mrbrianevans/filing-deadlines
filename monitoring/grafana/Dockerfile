FROM grafana/grafana:13.4.1-slim

# Slim images ship without the bundled datasource plugins.
# Keep installed plugins outside /var/lib/grafana so the grafana_data volume cannot hide them.
ENV GF_PATHS_PLUGINS=/var/lib/grafana-plugins

USER root
RUN mkdir -p "$GF_PATHS_PLUGINS" && chown -R grafana:root "$GF_PATHS_PLUGINS"

USER grafana
RUN grafana cli --pluginsDir "$GF_PATHS_PLUGINS" plugins install loki \
 && grafana cli --pluginsDir "$GF_PATHS_PLUGINS" plugins install prometheus

# Add provisioning
ADD provisioning /etc/grafana/provisioning
# Add configuration file
ADD grafana.ini /etc/grafana/grafana.ini
# Add dashboard json files
ADD dashboards /etc/grafana/dashboards
