#!/usr/bin/env ruby

require "yaml"

ROOT = File.expand_path("..", __dir__)


def parse_yaml(path, content)
  YAML.safe_load(content, aliases: false)
rescue Psych::Exception => error
  abort "Invalid YAML in #{path}: #{error.message}"
end

Dir.glob(File.join(ROOT, ".github/workflows/**/*.{yml,yaml}")).sort.each do |file|
  relative_path = file.delete_prefix("#{ROOT}/")
  parse_yaml(relative_path, File.read(file))
  puts "Valid YAML: #{relative_path}"
end

Dir.glob(File.join(ROOT, ".github/agents/**/*.agent.md")).sort.each do |file|
  relative_path = file.delete_prefix("#{ROOT}/")
  content = File.read(file)
  match = content.match(/\A---\s*\n(.*?)\n---\s*(?:\n|\z)/m)
  abort "Missing YAML front matter in #{relative_path}" unless match

  metadata = parse_yaml(relative_path, match[1])
  abort "Expected YAML mapping in #{relative_path}" unless metadata.is_a?(Hash)
  abort "Missing name or description in #{relative_path}" unless metadata["name"] && metadata["description"]
  puts "Valid agent metadata: #{relative_path}"
end

Dir.glob(File.join(ROOT, ".agents/skills/**/SKILL.md")).sort.each do |file|
  relative_path = file.delete_prefix("#{ROOT}/")
  content = File.read(file)
  match = content.match(/\A---\s*\n(.*?)\n---\s*(?:\n|\z)/m)
  abort "Missing YAML front matter in #{relative_path}" unless match

  metadata = parse_yaml(relative_path, match[1])
  abort "Expected YAML mapping in #{relative_path}" unless metadata.is_a?(Hash)
  abort "Missing name or description in #{relative_path}" unless metadata["name"] && metadata["description"]
  puts "Valid skill metadata: #{relative_path}"
end
